/**
 * Conversational Dashboard Page
 * Main interface with avatar, chat input, and message stream
 */

'use client';

import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAvatarStore } from '@/store/avatar-store';
import SimpleAvatar from '@/components/avatar/SimpleAvatar';
import ChatInput from '@/components/chat/ChatInput';
import MessageStream, { Message } from '@/components/chat/MessageStream';
import { COLORS, API_ENDPOINTS } from '@/lib/constants';
import { speakText } from "@/lib/audio/speech";
import { useConversation } from "@/contexts/ConversationContext";


const TARGET_SAMPLE_RATE = 16000;

/**
 * Linear resample mono Float32 PCM from one sample rate to another.
 * Good enough for speech recognition (whisper-tiny).
 */
function resampleLinear(
  input: Float32Array,
  inRate: number,
  outRate: number
): Float32Array {
  if (inRate === outRate) return input;
  const ratio = inRate / outRate;
  const outLength = Math.floor(input.length / ratio);
  const output = new Float32Array(outLength);
  for (let i = 0; i < outLength; i++) {
    const idx = i * ratio;
    const i0 = Math.floor(idx);
    const i1 = Math.min(i0 + 1, input.length - 1);
    const frac = idx - i0;
    output[i] = input[i0] * (1 - frac) + input[i1] * frac;
  }
  return output;
}

/** A live mic-capture session (Web Audio API), controllable start/stop. */
interface RecordingSession {
  ctx: AudioContext;
  source: MediaStreamAudioSourceNode;
  processor: ScriptProcessorNode;
  stream: MediaStream;
  chunks: Float32Array[];
}

/**
 * Start capturing raw mic audio as Float32 PCM via the Web Audio API.
 * Bypasses MediaRecorder/opus entirely — no compressed container to decode.
 */
async function startPcmRecording(): Promise<RecordingSession> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  const ctx: AudioContext = new AudioCtx();

  const source = ctx.createMediaStreamSource(stream);
  const processor = ctx.createScriptProcessor(4096, 1, 1);

  const chunks: Float32Array[] = [];
  processor.onaudioprocess = (e: AudioProcessingEvent) => {
    // Copy — the underlying buffer is reused between callbacks.
    chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
  };

  source.connect(processor);
  // We never write to the output buffer, so this stays silent (no echo),
  // but the connection is required for the processor to run in some browsers.
  processor.connect(ctx.destination);

  return { ctx, source, processor, stream, chunks };
}

/**
 * Stop a recording session and return the captured audio as mono PCM
 * resampled to 16 kHz (the format Whisper expects).
 */
async function stopPcmRecording(session: RecordingSession): Promise<Float32Array> {
  session.processor.disconnect();
  session.source.disconnect();
  session.stream.getTracks().forEach((t) => t.stop());

  const inputRate = session.ctx.sampleRate;
  await session.ctx.close();

  // Merge captured chunks into a single Float32Array.
  const total = session.chunks.reduce((sum, c) => sum + c.length, 0);
  console.log("Chunks:", session.chunks.length);
  console.log("Input sample rate:", inputRate);
  console.log("Total samples:", total);
  console.log("Duration:", (total / inputRate).toFixed(2), "seconds");
  const merged = new Float32Array(total);
  let offset = 0;
  for (const c of session.chunks) {
    merged.set(c, offset);
    offset += c.length;
  }

  return resampleLinear(merged, inputRate, TARGET_SAMPLE_RATE);
}

export default function DashboardPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAIResponding, setIsAIResponding] = useState(false);
  
  const {
      conversationId,
      setConversationId,
  } = useConversation();

  const searchParams = useSearchParams();
  const selectedConversationId = searchParams.get("conversationId");
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const recordingRef = useRef<RecordingSession | null>(null);
  const { position, setPosition, setAnimationState } = useAvatarStore();
  
  
  // Initialize conversation on load
  useEffect(() => {
    window.speechSynthesis.getVoices();
  
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  
    initializeConversation();
  
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [selectedConversationId, searchParams]);
  
  const initializeConversation = async () => {
    const isNewChat = searchParams.has("new");
    
    let url: string = API_ENDPOINTS.CONVERSATION;
    let method: "GET" | "POST" = "GET";
    
    if (isNewChat) {
        setConversationId(null);
        setMessages([]);
        setPosition("center");
    
        showGreeting();
    
        return;
    } else if (selectedConversationId) {
      url = `${API_ENDPOINTS.CONVERSATION}?conversationId=${selectedConversationId}`;
    }
  
    try {
      // Get or create conversation
      const response = await fetch(url, {
        method,
      });
      const data = await response.json();

      console.log("GET Conversation API Response:", data);
      
      if (data.conversationId) {
        setConversationId(data.conversationId);
      
        if (isNewChat) {
          setMessages([]);
          setPosition("center");
        
          await sendGreeting(data.conversationId);
        
          // Remove ?new=true from URL
          window.history.replaceState({}, "", "/dashboard");
        } else {
          // Existing conversation
          if (data.messages && data.messages.length > 0) {
            const loadedMessages: Message[] = data.messages.map((msg: any) => ({
              id: msg.id,
              role: msg.role,
              content: msg.content,
              timestamp: new Date(msg.created_at),
            }));
      
            setMessages(loadedMessages);
      
            if (loadedMessages.some((m) => m.role === "user")) {
              setPosition("top-right");
            }
          } else {
            await sendGreeting(data.conversationId);
          }
        }
            }
          } catch (error) {
            console.error("Failed to initialize conversation:", error);
          }
        };
        
        async function sendGreeting(conversationId: string) {
    // Import greeting function
    const greeting = getGreetingMessage();
    
    try {
      // Store greeting in database
      await fetch(API_ENDPOINTS.CONVERSATION, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            conversationId,
            content: greeting,
            role: "assistant",
        })
      });
      
      showGreeting(greeting);
    } catch (error) {
      console.error('Failed to save greeting:', error);
      showGreeting(greeting);
    }
  }
  
  const getGreetingMessage = () => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return "Good morning! How are you feeling today?";
    } else if (hour < 18) {
      return "Hi there! How's your day going?";
    } else {
      return "Good evening! How was your day?";
    }
  };
  
  const showGreeting = (greeting?: string) => {
    const greetingMessage: Message = {
      id: 'greeting',
      role: 'assistant',
      content: greeting || "Hi, how are you? How was your day?",
      timestamp: new Date(),
    };
    
    setMessages([greetingMessage]);
    
    // Animate avatar speaking
    setAnimationState('speaking');
    setTimeout(() => {
      setAnimationState('idle');
    }, 2000);
  };
  
  const handleSendMessage = async (content: string) => {

    // Stop any speech that is currently playing
      window.speechSynthesis.cancel();
    
    console.log("Current conversationId:", conversationId);
    
    let currentConversationId = conversationId;
    
    if (!currentConversationId) {
    
        const response = await fetch("/api/conversation/new", {
            method: "POST",
        });
    
        const data = await response.json();
    
        currentConversationId = data.conversationId;
    
        setConversationId(currentConversationId);
    
        await fetch(API_ENDPOINTS.CONVERSATION, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                conversationId: currentConversationId,
                role: "assistant",
                content: getGreetingMessage(),
            }),
        });
    
    }
    
    // Add user message to UI
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, userMessage]);
    
    // Move avatar to top-right on first user message
    if (position === 'center') {
      setPosition('top-right');
    }
    
    try {
      // Save user message to database
      await fetch(API_ENDPOINTS.CONVERSATION, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            conversationId: currentConversationId,
            content,
            role: "user",
        })
      });
      
      // Start streaming AI response
      setIsAIResponding(true);
      setAnimationState('speaking');
      
      const aiMessageId = `ai-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: aiMessageId,
          role: 'assistant',
          content: '',
          timestamp: new Date(),
          isStreaming: true,
        },
      ]);
      
      // Call streaming endpoint
      const streamResponse = await fetch(API_ENDPOINTS.CONVERSATION_STREAM, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: currentConversationId,
          userMessage: content,
        }),
      });
      
      if (!streamResponse.ok) {
        throw new Error('Streaming failed');
      }
      
      // Read SSE stream
      const reader = streamResponse.body?.getReader();
      const decoder = new TextDecoder();
      let fullResponse = '';
      
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = JSON.parse(line.slice(6));
              
              if (data.done) {
                // Streaming complete
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === aiMessageId
                      ? { ...msg, isStreaming: false }
                      : msg
                  )
                );
              } else {
                // Append character
                fullResponse += data.content;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === aiMessageId
                      ? { ...msg, content: fullResponse }
                      : msg
                  )
                );
              }
            }
          }
        }
      }
      
      setIsAIResponding(false);
      
      // Speak the AI response
      await speakText(
        fullResponse,
        () => {
          setAnimationState("speaking");
        },
        () => {
          setAnimationState("idle");
        }
      );
    } catch (error) {
      console.error('Failed to send message:', error);
      setIsAIResponding(false);
      setAnimationState('idle');
      
      // Show error message
      setMessages((prev) => [
        ...prev.filter((m) => !m.isStreaming),
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: "I'm sorry, I'm having trouble responding right now. Please try again.",
          timestamp: new Date(),
        },
      ]);
    }
  };
  
  // Mic toggle: first click starts recording, second click stops + transcribes.
  const handleVoiceToggle = async () => {
    if (isRecording) {
      await stopRecordingAndTranscribe();
    } else {
      await startRecording();
    }
  };

  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        alert('Microphone not supported in this browser.');
        return;
      }

      recordingRef.current = await startPcmRecording();
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
      alert('Could not access the microphone. Please check permissions.');
    }
  };

  const stopRecordingAndTranscribe = async () => {
    const session = recordingRef.current;
    if (!session) {
      setIsRecording(false);
      return;
    }

    recordingRef.current = null;
    setIsRecording(false);

    let pcm: Float32Array;
    try {
      pcm = await stopPcmRecording(session);
    } catch (error) {
      console.error('Failed to stop recording:', error);
      alert('Recording failed. Please try again.');
      return;
    }

    if (pcm.length === 0) {
      alert('No audio was captured. Please try again.');
      return;
    }

    // Copy into a plain ArrayBuffer so the body is an unambiguous BodyInit.
    const pcmBuffer = new ArrayBuffer(pcm.byteLength);
    new Float32Array(pcmBuffer).set(pcm);

    setIsTranscribing(true);
    try {
      const res = await fetch(API_ENDPOINTS.VOICE_TRANSCRIBE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: pcmBuffer,
      });

      if (!res.ok) {
        const err = await res.text();
        throw new Error(`Transcription failed: ${err}`);
      }

      const data = await res.json();
      const transcript = (data.text || '').trim();

      if (!transcript) {
        alert('No speech detected. Please try again.');
        return;
      }

      // Drop the transcript into the input box for review — user sends manually.
      setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
    } catch (error) {
      console.error('Voice transcription error:', error);
      alert('Voice transcription failed. Please try again.');
    } finally {
      setIsTranscribing(false);
    }
  };
  
  const handleFileUpload = (file: File) => {
    // Will be implemented later
    alert(`File upload will be available soon. Selected: ${file.name}`);
  };
  
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: `linear-gradient(135deg, ${COLORS.BACKGROUND_DARK} 0%, #1a2940 100%)`,
      }}
    >
      {/* Avatar */}
      <SimpleAvatar />
      
      {/* Message Stream */}
      <MessageStream messages={messages} />
      
      {/* Chat Input */}
      <ChatInput
        value={inputText}
        onChange={setInputText}
        onSendMessage={handleSendMessage}
        onVoiceToggle={handleVoiceToggle}
        isRecording={isRecording}
        isTranscribing={isTranscribing}
        onFileUpload={handleFileUpload}
        disabled={isAIResponding}
      />
      
      {/* Disclaimer Banner (dismissible) */}
      {messages.length === 1 && (
        <div
          className="fixed top-4 left-1/2 -translate-x-1/2 max-w-2xl w-full mx-4 px-4 py-2 rounded-lg text-sm text-center z-30 cursor-pointer hover:opacity-90 transition-opacity"
          style={{
            background: `${COLORS.PRIMARY_ACCENT}99`,
            backdropFilter: 'blur(10px)',
            color: COLORS.LIGHT_SURFACE,
            border: `1px solid ${COLORS.PRIMARY_ACCENT}99`,
          }}
          onClick={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          title="Click to dismiss"
        >
          💙 NesyAI provides wellness support, not medical diagnosis. In crisis? Call 988 or 911.
          <span className="ml-2 opacity-60 text-xs">(click to dismiss)</span>
        </div>
      )}
    </div>
  );
}
