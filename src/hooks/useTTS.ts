'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Voice name substrings ordered by preference (most natural first)
const PREFERRED_VOICE_KEYWORDS = [
  'Google 日本語',
  'Google Japanese',
  'Nanami',       // Microsoft neural (Edge)
  'Kyoko',        // Apple macOS — decent quality
  'O-ren',        // Apple
  'Haruka',       // Microsoft
  'Ichiro',       // Microsoft
];

function pickBestJapaneseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const japanese = voices.filter(
    (v) => v.lang.startsWith('ja') || v.lang.startsWith('ja-JP')
  );
  if (japanese.length === 0) return null;

  for (const keyword of PREFERRED_VOICE_KEYWORDS) {
    const match = japanese.find((v) => v.name.includes(keyword));
    if (match) return match;
  }

  // Prefer remote/online voices over local ones (usually better quality)
  const remote = japanese.find((v) => !v.localService);
  if (remote) return remote;

  return japanese[0];
}

export function useTTS() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    setIsSupported(true);

    const loadVoices = () => {
      voiceRef.current = pickBestJapaneseVoice(window.speechSynthesis.getVoices());
    };

    loadVoices();
    // Chrome loads voices asynchronously
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  const speak = useCallback((text: string) => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    if (voiceRef.current) utterance.voice = voiceRef.current;
    utterance.rate = 0.78;   // slightly slower = clearer for kids
    utterance.pitch = 1.0;   // neutral pitch sounds more natural
    utterance.volume = 1.0;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [isSupported]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [isSupported]);

  return { speak, stop, isSpeaking, isSupported };
}
