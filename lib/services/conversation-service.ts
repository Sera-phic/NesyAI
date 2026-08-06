/**
 * Conversation Service
 * Business logic for conversation management
 * SERVER-SIDE ONLY
 */

import { getSupabaseServerClient } from '@/lib/supabase/server';

const supabaseServer = getSupabaseServerClient();
import { Conversation, ConversationMessage } from '@/types/database';

async function ensureUserExists(userId: string): Promise<void> {
  const { data: existingUser } = await supabaseServer
    .from('users')
    .select('id')
    .eq('id', userId)
    .maybeSingle();

  if (existingUser) {
    return;
  }

  const { error } = await supabaseServer.from('users').insert({
    id: userId,
    email: `${userId}@local.invalid`,
    password_hash: null,
    full_name: null,
    avatar_url: null,
  });

  if (error && error.code !== '23505') {
    console.error('ensureUserExists failed:', error);
  }
}

export interface CreateConversationParams {
  userId: string;
}

export interface AddMessageParams {
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  voiceUrl?: string;
  emotionAnalysis?: any;
}

function logSupabaseError(
  label: string,
  error: any,
  context?: Record<string, unknown>
) {
  console.error(label, {
    ...(context ? { context } : {}),
    message: error?.message,
    details: error?.details,
    hint: error?.hint,
    code: error?.code,
  });
}


/**
 * Create a new conversation
 */
export async function createConversation(
  params: CreateConversationParams
): Promise<{ data: Conversation | null; error: Error | null }> {
  try {
    await ensureUserExists(params.userId);

    const { data, error } = await supabaseServer
      .from('conversations')
      .insert({
        user_id: params.userId,
        started_at: new Date().toISOString(),
        last_message_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      // Supabase error often includes: message, details, hint, code
      logSupabaseError('Supabase create conversation error:', error, {
        userId: params.userId,
        table: 'conversations',
        operation: 'insert',
      });
      throw error;
    }


    return { data, error: null };
  } catch (error) {
    console.error('Create conversation failed:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to create conversation'),
    };
  }
}

/**
 * Add a message to a conversation
 */
export async function addMessage(
  params: AddMessageParams
): Promise<{ data: ConversationMessage | null; error: Error | null }> {
  try {
    const { data, error } = await supabaseServer
      .from('conversation_messages')
      .insert({
        conversation_id: params.conversationId,
        role: params.role,
        content: params.content,
        voice_url: params.voiceUrl,
        emotion_analysis: params.emotionAnalysis,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

      await supabaseServer
        .from("conversations")
        .update({
          last_message_at: new Date().toISOString(),
        })
        .eq("id", params.conversationId);

    if (error) {
      logSupabaseError('Supabase addMessage error:', error, {
        conversationId: params.conversationId,
        role: params.role,
        contentLength: params.content?.length,
        hasVoiceUrl: Boolean(params.voiceUrl),
        table: 'conversation_messages',
        operation: 'insert',
      });
      throw error;
    }


    return { data, error: null };
  } catch (error) {
    // Catch-all so callers don't lose the original failure context.
    logSupabaseError('Supabase addMessage failed (caught):', error, {
      conversationId: params.conversationId,
      role: params.role,
      contentLength: params.content?.length,
      table: 'conversation_messages',
      operation: 'insert',
    });

    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to add message'),
    };
  }

}

/**
 * Get conversation history
 */
export async function getConversationHistory(
  conversationId: string
): Promise<{ data: ConversationMessage[] | null; error: Error | null }> {
  try {
    const { data, error } = await supabaseServer
      .from('conversation_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to get conversation history'),
    };
  }
}

/**
 * Get user's latest conversation
 */
export async function getLatestConversation(
  userId: string
): Promise<{ data: Conversation | null; error: Error | null }> {
  try {
    const { data, error } = await supabaseServer
      .from('conversations')
      .select('*')
      .eq('user_id', userId)
      .order('last_message_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows returned

    return { data, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to get latest conversation'),
    };
  }
}

/**
 * Get or create conversation for user
 */
export async function getOrCreateConversation(
  userId: string
): Promise<{ data: Conversation | null; error: Error | null }> {
  // Try to get latest conversation
  const { data: existing } = await getLatestConversation(userId);

  if (existing) {
    return { data: existing, error: null };
  }

  // Create new conversation if none exists
  return await createConversation({ userId });
}

/**
 * Force create a completely new conversation.
 * Used when user clicks "New Chat".
 */
export async function createNewConversationForUser(
  userId: string
): Promise<{ data: Conversation | null; error: Error | null }> {
  return await createConversation({
    userId,
  });
}

/**
 * Get all conversations of a user
 */
export async function getAllConversations(userId: string) {
  try {
    // Get all conversations
    const { data: conversations, error } = await supabaseServer
      .from("conversations")
      .select("*")
      .eq("user_id", userId)
      .order("last_message_at", { ascending: false });

    if (error) throw error;

    // Add the first user message as title
    const conversationsWithTitle = await Promise.all(
      (conversations || []).map(async (conversation) => {
        const { data: firstMessage } = await supabaseServer
          .from("conversation_messages")
          .select("content")
          .eq("conversation_id", conversation.id)
          .eq("role", "user")
          .order("created_at", { ascending: true })
          .limit(1)
          .single();

        return {
          ...conversation,
          title:
            firstMessage?.content?.slice(0, 45) ||
            "New Conversation",
        };
      })
    );

    return {
      data: conversationsWithTitle,
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error:
        error instanceof Error
          ? error
          : new Error("Failed to fetch conversations"),
    };
  }
}

