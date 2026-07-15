/**
 * Conversation Streaming API
 * Server-Sent Events (SSE) for streaming AI responses
 */

import { NextRequest } from 'next/server';
import { addMessage, getConversationHistory } from '@/lib/services/conversation-service';
import { generateAIResponse } from '@/lib/ai/ai-service';

/**
 * POST /api/conversation/stream
 * Stream AI response
 */
export async function POST(request: NextRequest) {
  console.log("====== STREAM ROUTE HIT ======");
  try {
    const body = await request.json();
    const { conversationId, userMessage } = body;

    if (!conversationId || !userMessage) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400 }
      );
    }

    // Get conversation history for context
    const { data: history } = await getConversationHistory(conversationId);
    
    // Convert to AI format (last 10 messages for context)
    // Keep only the most recent conversation context
    const recentHistory = (history || []).slice(-6);
    
    const conversationContext = recentHistory.map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: msg.content,
    }));

    // Create a ReadableStream for SSE
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Generate AI response with full context
          const response = await generateAIResponse(conversationContext);

          // Stream the response character by character
          for (let i = 0; i < response.length; i++) {
            const chunk = response[i];
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ content: chunk, done: false })}\n\n`)
            );
            // Small delay to simulate streaming
            await new Promise((resolve) => setTimeout(resolve, 30));
          }

          // Send completion signal
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ content: '', done: true })}\n\n`)
          );

          // Store the complete AI message in database
          await addMessage({
            conversationId,
            role: 'assistant',
            content: response,
          });

          controller.close();
        } catch (error) {
          console.error('Stream error:', error);
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error("STREAM ERROR:");
    console.error(error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500 }
    );
  }
}
