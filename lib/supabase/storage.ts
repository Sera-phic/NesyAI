/**
 * Supabase Storage Utilities
 * Handles file uploads for voice recordings and avatars
 */

import { getSupabaseClient } from './client';

const supabase = getSupabaseClient();

export const STORAGE_BUCKETS = {
  VOICE_RECORDINGS: 'voice-recordings',
  AVATARS: 'avatars',
  THERAPIST_PHOTOS: 'therapist-photos',
} as const;

/**
 * Upload a file to Supabase Storage
 */
export async function uploadFile(
  bucket: keyof typeof STORAGE_BUCKETS,
  path: string,
  file: File | Blob
): Promise<{ url: string | null; error: Error | null }> {
  try {
    const bucketName = STORAGE_BUCKETS[bucket];

    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      return { url: null, error };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(data.path);

    return { url: urlData.publicUrl, error: null };
  } catch (error) {
    return {
      url: null,
      error: error instanceof Error ? error : new Error('Upload failed'),
    };
  }
}

/**
 * Delete a file from Supabase Storage
 */
export async function deleteFile(
  bucket: keyof typeof STORAGE_BUCKETS,
  path: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const bucketName = STORAGE_BUCKETS[bucket];

    const { error } = await supabase.storage.from(bucketName).remove([path]);

    if (error) {
      return { success: false, error };
    }

    return { success: true, error: null };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error : new Error('Delete failed'),
    };
  }
}

/**
 * Get a signed URL for private files (valid for 1 hour)
 */
export async function getSignedUrl(
  bucket: keyof typeof STORAGE_BUCKETS,
  path: string,
  expiresIn: number = 3600
): Promise<{ url: string | null; error: Error | null }> {
  try {
    const bucketName = STORAGE_BUCKETS[bucket];

    const { data, error } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(path, expiresIn);

    if (error) {
      return { url: null, error };
    }

    return { url: data.signedUrl, error: null };
  } catch (error) {
    return {
      url: null,
      error: error instanceof Error ? error : new Error('Failed to get signed URL'),
    };
  }
}
