import { pipeline } from '@xenova/transformers';

/**
 * Whisper transcription (local, via @xenova/transformers).
 *
 * IMPORTANT: The ASR pipeline expects RAW audio as a Float32Array of
 * mono PCM samples at 16 kHz — NOT compressed file bytes (webm/opus/mp3).
 * We decode + resample on the client (Web Audio API) and send the PCM here.
 */

let whisperPipeline: Awaited<ReturnType<typeof pipeline>> | null = null;

async function getWhisperPipeline() {
  if (whisperPipeline) return whisperPipeline;

  // First call downloads the model (~150 MB for whisper-tiny), then it is cached.
  // NOTE: the model is the 2nd POSITIONAL arg (a string), not an options object.
  // Cast to loosen types because the pipeline signature varies between versions.
  whisperPipeline = await (pipeline as any)(
    'automatic-speech-recognition',
    'Xenova/whisper-tiny'
  );

  return whisperPipeline;
}

export async function generateWhisperTranscription(
  audio: Float32Array,
  language?: string
): Promise<string> {
  const transcriber = await getWhisperPipeline();

  console.log("===== WHISPER DEBUG =====");
  
  console.log("Samples:", audio.length);
  
  let maxAmplitude = 0;
  
  for (const sample of audio) {
    maxAmplitude = Math.max(maxAmplitude, Math.abs(sample));
  }
  
  console.log("Max amplitude:", maxAmplitude);
  
  console.log(
    "First 30 samples:",
    Array.from(audio.slice(0, 30))
  );

  const result: any = await (transcriber as any)(audio, {
    language,
    task: "transcribe",
  });

  console.log("Whisper Result:", result);

  const text =
    result?.text ??
    result?.transcription ??
    "";

  console.log("Transcript:", text);

  return text.trim();
}
