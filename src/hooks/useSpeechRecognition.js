import { useCallback, useEffect, useRef, useState } from 'react';

export function useSpeechRecognition({ language = 'en-IN', onTranscript } = {}) {
  const SpeechRecognitionAPI =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognitionAPI);
  const recognitionRef = useRef(null);
  const onTranscriptRef = useRef(onTranscript);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if recognition already ended
      }
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    if (!SpeechRecognitionAPI) {
      setError('Voice input is not supported in this browser. Please type your message instead.');
      return;
    }

    setError('');

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore abort errors
      }
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let combinedTranscript = '';
      for (let i = 0; i < event.results.length; i += 1) {
        combinedTranscript += event.results[i][0].transcript;
      }
      if (onTranscriptRef.current && combinedTranscript.trim()) {
        onTranscriptRef.current(combinedTranscript.trim());
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setError('Microphone permission was denied. You can continue typing your message.');
      } else if (event.error === 'no-speech') {
        setError('No speech was detected. Please try again or type your message.');
      } else if (event.error !== 'aborted') {
        setError('Speech input could not be completed. Please type your message.');
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      setError('Unable to start microphone right now. Please type your message.');
      setIsListening(false);
    }
  }, [SpeechRecognitionAPI, language]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Cleanup on unmount
        }
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    error,
    startListening,
    stopListening,
    clearError: () => setError(''),
  };
}
