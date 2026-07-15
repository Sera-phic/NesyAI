/**
 * AI Service
 * Handles AI model interactions for conversation responses
 */
import OpenAI from "openai";

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

const SYSTEM_PROMPT = `You are NeSy, an empathetic AI wellness companion. Your role is to:

1. Listen actively and provide emotional support
2. Ask thoughtful, open-ended questions to help users explore their feelings
3. Use a warm, gentle, non-judgmental tone
4. Never diagnose or provide medical advice
5. Encourage self-reflection and emotional awareness
6. Keep responses concise (2-3 sentences max)
7. Show genuine care and understanding

Important guidelines:
- You are NOT a therapist or medical professional
- You provide wellness support, not treatment
- If someone expresses severe distress or crisis, gently suggest professional help
- Use "I" statements to show empathy: "I understand", "I hear you"
- Mirror the user's emotions to validate their feelings
- Ask follow-up questions to deepen the conversation

Tone: Friend-to-friend, warm, curious, supportive - like a caring friend who really listens.`;

const openrouter = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",

  defaultHeaders: {
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "NeSyAI",
  },
});

export async function generateAIResponse(
  conversationHistory: Message[]
): Promise<string> {
  try {
    const completion = await openrouter.chat.completions.create({
      model: "google/gemini-2.5-flash",

      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        ...conversationHistory.slice(-20),
      ],

      temperature: 0.8,
      max_tokens: 300,
    });

    const aiResponse = completion.choices?.[0]?.message?.content;
    
    if (!aiResponse) {
      return getFallbackResponse(conversationHistory);
    }
    
    return aiResponse;
  } catch (error) {
    console.error("OpenRouter Error:");
    
    if (error instanceof Error) {
      console.error(error.message);
    } else {
      console.error(error);
    }

    console.log("Falling back to local AI...");

    return getFallbackResponse(conversationHistory);
  }
}

function getFallbackResponse(conversationHistory: Message[]): string {
  const lastUserMessage = conversationHistory
    .filter(m => m.role === 'user')
    .pop()?.content.toLowerCase() || '';

  if (lastUserMessage.includes('stress') || lastUserMessage.includes('anxious') || lastUserMessage.includes('worried')) {
    const responses = [
      "I hear that you're feeling stressed. What's been weighing on your mind lately?",
      "Stress can feel overwhelming. Can you tell me more about what's causing these feelings?",
      "It sounds like you're carrying a lot right now. What would help you feel more at ease?",
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  if (lastUserMessage.includes('sad') || lastUserMessage.includes('down') || lastUserMessage.includes('depressed')) {
    const responses = [
      "I'm sorry you're feeling this way. How long have you been feeling down?",
      "That must be really difficult. What do you think is contributing to these feelings?",
      "I hear you. Sometimes it helps to talk about it. What's been on your mind?",
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  if (lastUserMessage.includes('happy') || lastUserMessage.includes('good') || lastUserMessage.includes('great')) {
    const responses = [
      "I'm glad to hear you're feeling good! What's been going well for you?",
      "That's wonderful! Tell me more about what's making you feel positive.",
      "It's great to hear that. What's been bringing you joy lately?",
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  if (lastUserMessage.includes('tired') || lastUserMessage.includes('sleep') || lastUserMessage.includes('exhausted')) {
    const responses = [
      "Feeling tired can really affect your mood. How have you been sleeping?",
      "Rest is so important. What's been keeping you from getting enough sleep?",
      "It sounds like you need some rest. What's your sleep routine like?",
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  if (lastUserMessage.includes('work') || lastUserMessage.includes('job') || lastUserMessage.includes('boss')) {
    const responses = [
      "Work can be a major source of stress. What's been challenging at work?",
      "I understand work situations can be tough. Tell me more about what's happening.",
      "How is your work situation affecting your overall well-being?",
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  const generalResponses = [
    "I understand. Tell me more about how you're feeling.",
    "That sounds important. How has this been affecting you?",
    "I'm here to listen. What's been on your mind?",
    "It sounds like you're going through something significant. Can you share more?",
    "I hear you. How are you coping with this?",
    "Thank you for sharing that with me. How long has this been on your mind?",
  ];

  return generalResponses[Math.floor(Math.random() * generalResponses.length)];
}

export function generateGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning! How are you feeling today?";
  if (hour < 18) return "Hi there! How's your day going?";
  return "Good evening! How was your day?";
}
