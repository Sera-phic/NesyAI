import { NextRequest, NextResponse } from 'next/server';
import { generateWhisperTranscription } from '@/lib/ai/whisper/transcribe';

// Whisper runs in Node (native ONNX runtime) and the first call downloads
// the model, so give the route Node runtime + a generous timeout.
export const runtime = 'nodejs';
export const maxDuration = 120;
export const dynamic = 'force-dynamic';

/**
 * POST /api/voice/transcribe
 *
 * Body: raw Float32 PCM (little-endian), mono, 16 kHz — decoded on the client.
 * Content-Type: application/octet-stream
 *
 * Returns: { text: string }
 */
export async function POST(request: NextRequest) {
  try {
    const arrayBuffer = await request.arrayBuffer();

    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
      return NextResponse.json(
        { error: 'No audio data received' },
        { status: 400 }
      );
    }

    // Float32Array requires the byte length to be a multiple of 4.
    if (arrayBuffer.byteLength % 4 !== 0) {
      return NextResponse.json(
        { error: 'Malformed PCM payload (expected Float32 samples)' },
        { status: 400 }
      );
    }

    const pcm = new Float32Array(arrayBuffer);

    const text = await generateWhisperTranscription(pcm);

    return NextResponse.json({ text });
  } catch (error) {
    console.error('Transcription error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Transcription failed' },
      { status: 500 }
    );
  }
}
