let currentUtterance: SpeechSynthesisUtterance | null = null;

export function stopSpeaking() {
  window.speechSynthesis.cancel();
}

export function speakText(
  text: string,
  onStart?: () => void,
  onEnd?: () => void
) {
  if (!text) return;

  stopSpeaking();

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.rate = 1;
  utterance.pitch = 1;
  utterance.volume = 1;

  // Try to use a female voice
  const voices = window.speechSynthesis.getVoices();

  const female =
    voices.find(v =>
      v.name.toLowerCase().includes("zira")
    ) ||
    voices.find(v =>
      v.name.toLowerCase().includes("female")
    ) ||
    voices.find(v =>
      v.name.toLowerCase().includes("samantha")
    ) ||
    voices.find(v =>
      v.name.toLowerCase().includes("google us english")
    ) ||
    voices[0];

  if (female) {
    utterance.voice = female;
  }

  utterance.onstart = () => {
    onStart?.();
  };

  utterance.onend = () => {
    onEnd?.();
  };

  currentUtterance = utterance;

  window.speechSynthesis.speak(utterance);
}