/**
 * Conversation API Route
 * POST: Create conversation and add message
 * GET: Retrieve conversation history
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  addMessage,
  getConversationHistory,
  getOrCreateConversation,
} from '@/lib/services/conversation-service';
import { getSession } from '@/lib/auth/session';

/**
 * POST /api/conversation
 * Add a message to the conversation
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
        conversationId,
        content,
        role = "user",
    } = body;

    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { error: 'Message content is required' },
        { status: 400 }
      );
    }

    // Resolve the authenticated user from the session cookie.
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = session.id;

    // Use provided conversation id, otherwise use latest conversation
    const activeConversationId =
      conversationId ??
      (await getOrCreateConversation(userId)).data?.id;
    
    if (!activeConversationId) {
      return NextResponse.json(
        {
          error: "Failed to get conversation",
        },
        {
          status: 500,
        }
      );
    }

    // Add message to conversation
    const { data: message, error: msgError } = await addMessage({
      conversationId: activeConversationId,
      role,
      content,
    });

    if (msgError || !message) {
      console.error('Message error:', msgError);
      return NextResponse.json(
        { error: 'Failed to add message', details: msgError?.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message,
      conversationId: activeConversationId,
    });
  } catch (error) {
    console.error('Conversation API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/conversation?conversationId=xxx
 * Retrieve conversation history
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');

    if (!conversationId) {
      // If no conversation ID, get or create for the authenticated user
      const userId = session.id;
      const { data: conversation, error } = await getOrCreateConversation(userId);

      if (error || !conversation) {
        console.error('GET conversation error:', error);
        return NextResponse.json(
          { error: 'Failed to get conversation', details: error?.message },
          { status: 500 }
        );
      }

      const { data: messages } = await getConversationHistory(conversation.id);
      
      return NextResponse.json({
        conversationId: conversation.id,
        messages: messages || [],
      });
    }

    // Get conversation history
    const { data: messages, error } = await getConversationHistory(conversationId);

    if (error) {
      console.error('GET history error:', error);
      return NextResponse.json(
        { error: 'Failed to get conversation history', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      conversationId,
      messages: messages || [],
    });
  } catch (error) {
    console.error('Conversation GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}