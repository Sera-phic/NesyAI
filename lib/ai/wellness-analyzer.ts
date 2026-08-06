/**
 * Wellness Analyzer
 * Turns one day's conversation transcript into a structured, non-diagnostic
 * wellness assessment via OpenRouter (Gemini Flash, low temperature).
 *
 * SERVER-SIDE ONLY. Deliberately separate from lib/ai/ai-service.ts —
 * the chat pipeline is never touched by this module.
 */

import OpenAI from 'openai';
import { z } from 'zod';
import { WELLNESS } from '@/lib/constants';
import { LLMWellnessAnalysis } from '@/types/database';

export interface TranscriptMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface DayAnalysisResult {
  /** Overall wellness 0-1 (higher = better). */
  score: number;
  analysis: LLMWellnessAnalysis;
}

const openrouter = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
  defaultHeaders: {
    'HTTP-Referer': 'http://localhost:3000',
    'X-Title': 'NeSyAI',
  },
});

const riskSignalSchema = z
  .object({
    level: z.enum(['mild', 'moderate', 'elevated']),
    evidence: z.string().min(1).max(500),
  })
  .nullable();

const analysisSchema = z.object({
  score: z.number().min(0).max(1),
  mental_state_label: z.enum(
    WELLNESS.MENTAL_STATES as unknown as [string, ...string[]]
  ),
  emotions: z.record(z.string(), z.number().min(0).max(1)),
  stress_level: z.number().min(0).max(1),
  risk_signals: z.object({
    burnout: riskSignalSchema,
    low_mood_persistence: riskSignalSchema,
  }),
  explanation: z.string().min(1).max(1000),
  day_summary: z.string().min(1).max(1000),
  confidence: z.number().min(0).max(1),
});

const SYSTEM_PROMPT = `You are a wellness signal analyzer for NeSy AI, a mental wellness platform. You are NOT a diagnostician and must NEVER use diagnostic or clinical language (no disorder names, no "diagnosis", no medical claims).

You will receive one day's conversation between a user and their AI wellness companion. Assess the user's overall wellness that day based ONLY on what the user expressed.

Respond with ONLY a JSON object (no markdown fences, no prose) in exactly this shape:
{
  "score": 0.0-1.0,                      // overall wellness, higher = better day
  "mental_state_label": one of ["thriving","balanced","coping","stressed","struggling"],
  "emotions": { "<emotion>": 0.0-1.0 },  // 2-5 emotions actually evident in the user's words (e.g. anxiety, sadness, hope, joy, frustration, calm)
  "stress_level": 0.0-1.0,
  "risk_signals": {
    "burnout": null or { "level": "mild"|"moderate"|"elevated", "evidence": "short paraphrase of what the user said" },
    "low_mood_persistence": null or { "level": "mild"|"moderate"|"elevated", "evidence": "short paraphrase" }
  },
  "explanation": "2-3 sentences, addressed to the user ('You mentioned...'), explaining why you assessed the day this way. Warm, non-clinical.",
  "day_summary": "1-2 neutral sentences summarizing what the conversation was about.",
  "confidence": 0.0-1.0               // lower when the conversation was short or ambiguous
}

Rules:
- Set risk_signals to null unless there is clear, repeated evidence in the user's own words. Be conservative.
- "low_mood_persistence" means language suggesting low mood persisting across the day/recent days — never label it as anything clinical.
- Short or small-talk-only conversations → mid-range score with low confidence.
- Base everything on the USER's messages; the assistant's messages are context only.`;

/** Format the day's messages into a compact transcript, capped in length. */
function buildTranscript(messages: TranscriptMessage[]): string {
  const lines = messages.map(
    (m) => `${m.role === 'user' ? 'User' : 'Companion'}: ${m.content}`
  );
  let transcript = lines.join('\n');
  if (transcript.length > WELLNESS.MAX_TRANSCRIPT_CHARS) {
    // Keep the most recent part of the day — later messages carry the day's arc
    transcript = transcript.slice(-WELLNESS.MAX_TRANSCRIPT_CHARS);
  }
  return transcript;
}

/** Strip accidental markdown fences and parse. */
function parseModelJson(raw: string): unknown {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  return JSON.parse(cleaned);
}

async function callModel(transcript: string, date: string): Promise<unknown> {
  const completion = await openrouter.chat.completions.create({
    model: 'google/gemini-2.5-flash',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Conversation from ${date}:\n\n${transcript}`,
      },
    ],
    temperature: 0.2,
    max_tokens: 800,
    response_format: { type: 'json_object' },
  });

  const raw = completion.choices?.[0]?.message?.content;
  if (!raw) throw new Error('Empty analyzer response');
  return parseModelJson(raw);
}

/**
 * Analyze one day's transcript. Validates the model output with Zod and
 * retries once on malformed output; returns { data: null, error } if both
 * attempts fail (the day will simply be retried on a later visit).
 */
export async function analyzeDayConversation(
  messages: TranscriptMessage[],
  date: string
): Promise<{ data: DayAnalysisResult | null; error: Error | null }> {
  const userMessageCount = messages.filter((m) => m.role === 'user').length;
  if (userMessageCount === 0) {
    return { data: null, error: new Error('No user messages to analyze') };
  }

  const transcript = buildTranscript(messages);

  let lastError: Error | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const parsed = analysisSchema.safeParse(await callModel(transcript, date));
      if (!parsed.success) {
        lastError = new Error(
          `Analyzer output failed validation: ${parsed.error.issues[0]?.message}`
        );
        continue;
      }

      const out = parsed.data;
      const analysis: LLMWellnessAnalysis = {
        mental_state_label: out.mental_state_label,
        emotions: out.emotions,
        stress_level: out.stress_level,
        risk_signals: out.risk_signals,
        explanation: out.explanation,
        day_summary: out.day_summary,
        message_count: userMessageCount,
        confidence: out.confidence,
      };

      return { data: { score: out.score, analysis }, error: null };
    } catch (error) {
      lastError =
        error instanceof Error ? error : new Error('Analyzer call failed');
    }
  }

  console.error(`Wellness analysis failed for ${date}:`, lastError?.message);
  return { data: null, error: lastError };
}
