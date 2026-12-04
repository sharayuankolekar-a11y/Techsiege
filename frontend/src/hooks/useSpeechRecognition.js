import { useCallback, useEffect, useRef, useState } from 'react';

export function useSpeechRecognition({
  language = 'en-IN',
  continuous = false,
  onTranscript,
  onSpeechUpdate,
} = {}) {
  const SpeechRecognitionAPI =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognitionAPI);
  const recognitionRef = useRef(null);
  const onTranscriptRef = useRef(onTranscript);
  const onSpeechUpdateRef = useRef(onSpeechUpdate);

  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    onSpeechUpdateRef.current = onSpeechUpdate;
  }, [onSpeechUpdate]);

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

  const resetTranscript = useCallback(() => {
    setInterimTranscript('');
    setFinalTranscript('');
  }, []);

  const startListening = useCallback(() => {
    if (!SpeechRecognitionAPI) {
      setError('Voice input is not supported in this browser. Please type your message instead.');
      return;
    }

    setError('');
    setInterimTranscript('');

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore abort errors
      }
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = language;
    recognition.continuous = Boolean(continuous);
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let sessionFinalText = '';

    recognition.onstart = () => {
      sessionFinalText = '';
      setFinalTranscript('');
      setInterimTranscript('');
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let accumulatedFinal = '';
      let currentInterim = '';
      let sawFinalInEvent = false;

      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        const piece = result?.[0]?.transcript || '';
        if (result.isFinal) {
          accumulatedFinal = `${accumulatedFinal} ${piece}`.trim();
          sawFinalInEvent = true;
        } else {
          currentInterim = `${currentInterim} ${piece}`.trim();
        }
      }

      sessionFinalText = accumulatedFinal;
      const combinedText = `${accumulatedFinal} ${currentInterim}`.trim();

      setFinalTranscript(accumulatedFinal);
      setInterimTranscript(currentInterim);

      if (onSpeechUpdateRef.current) {
        onSpeechUpdateRef.current({
          finalText: accumulatedFinal,
          interimText: currentInterim,
          combinedText,
          isFinal: sawFinalInEvent && !currentInterim,
        });
      }

      if (onTranscriptRef.current && combinedText) {
        onTranscriptRef.current(combinedText);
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
      setInterimTranscript('');
      if (onSpeechUpdateRef.current && sessionFinalText) {
        onSpeechUpdateRef.current({
          finalText: sessionFinalText,
          interimText: '',
          combinedText: sessionFinalText,
          isFinal: true,
        });
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      setError('Unable to start microphone right now. Please type your message.');
      setIsListening(false);
    }
  }, [SpeechRecognitionAPI, continuous, language]);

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
    interimTranscript,
    finalTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript,
    clearError: () => setError(''),
  };
}
