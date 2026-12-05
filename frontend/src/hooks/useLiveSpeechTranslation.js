import { useCallback, useEffect, useRef, useState } from 'react';

const SPEECH_UPDATE_THROTTLE_MS = 160;

export function useLiveSpeechTranslation({
  role = 'patient',
  sourceLanguage = 'en',
  targetLanguage = 'en',
  socketConnected = false,
  emitLiveSpeechUpdate,
  emitLiveSpeechTranslate,
}) {
  const [liveSpeech, setLiveSpeech] = useState({
    interimText: '',
    finalText: '',
    combinedText: '',
    isFinal: false,
    sourceLanguage,
    targetLanguage,
  });
  const [liveTranslation, setLiveTranslation] = useState({
    translatedText: '',
    sourceText: '',
    sourceLanguage,
    targetLanguage,
    status: 'idle', // 'idle' | 'translating' | 'success' | 'unavailable' | 'not_needed'
    sequence: 0,
  });

  const sequenceRef = useRef(0);
  const lastEmitAtRef = useRef(0);
  const lastTranslatedKeyRef = useRef('');
  const lastFinalTextRef = useRef('');
  const inFlightRef = useRef(false);
  const queuedRequestRef = useRef(null);
  const latestFinalTextRef = useRef('');

  const runTranslation = useCallback(
    async ({ text, srcLang, tgtLang, isFinal, sequence }) => {
      const clean = (text || '').trim();
      if (!clean) {
        setLiveTranslation({
          translatedText: '',
          sourceText: '',
          sourceLanguage: srcLang,
          targetLanguage: tgtLang,
          status: 'idle',
          sequence,
        });
        return;
      }

      const key = `${srcLang}->${tgtLang}:${clean}`;
      if (srcLang === tgtLang) {
        lastTranslatedKeyRef.current = key;
        setLiveTranslation({
          translatedText: clean,
          sourceText: clean,
          sourceLanguage: srcLang,
          targetLanguage: tgtLang,
          status: 'not_needed',
          sequence,
        });
        emitLiveSpeechTranslate?.({
          text: clean,
          sourceLanguage: srcLang,
          targetLanguage: tgtLang,
          isFinal,
          sequence,
        });
        return;
      }

      if (lastTranslatedKeyRef.current === key && !isFinal) {
        return;
      }

      if (inFlightRef.current) {
        queuedRequestRef.current = { text: clean, srcLang, tgtLang, isFinal, sequence };
        return;
      }

      inFlightRef.current = true;
      setLiveTranslation((prev) => ({
        ...prev,
        sourceText: clean,
        sourceLanguage: srcLang,
        targetLanguage: tgtLang,
        status: 'translating',
        sequence,
      }));

      try {
        const res = await emitLiveSpeechTranslate({
          text: clean,
          sourceLanguage: srcLang,
          targetLanguage: tgtLang,
          isFinal,
          sequence,
        });

        if (res?.skipped) {
          return;
        }

        if (sequence >= sequenceRef.current - 5) {
          if (res?.translationStatus === 'success' && res?.translatedText) {
            lastTranslatedKeyRef.current = key;
            setLiveTranslation({
              translatedText: res.translatedText,
              sourceText: clean,
              sourceLanguage: srcLang,
              targetLanguage: tgtLang,
              status: 'success',
              sequence,
            });
          } else {
            setLiveTranslation({
              translatedText: '',
              sourceText: clean,
              sourceLanguage: srcLang,
              targetLanguage: tgtLang,
              status: 'unavailable',
              sequence,
            });
          }
        }
      } finally {
        inFlightRef.current = false;
        const queued = queuedRequestRef.current;
        if (queued) {
          queuedRequestRef.current = null;
          runTranslation(queued);
        }
      }
    },
    [emitLiveSpeechTranslate]
  );

  const handleSpeechUpdate = useCallback(
    ({ finalText = '', interimText = '', combinedText = '', isFinal = false }) => {
      const cleanFinal = finalText.trim();
      const cleanInterim = interimText.trim();
      const trimmedCombined = combinedText.trim();

      sequenceRef.current += 1;
      const currentSeq = sequenceRef.current;

      setLiveSpeech({
        interimText: cleanInterim,
        finalText: cleanFinal,
        combinedText: trimmedCombined,
        isFinal: Boolean(isFinal),
        sourceLanguage,
        targetLanguage,
      });

      const now = Date.now();
      if (isFinal || now - lastEmitAtRef.current >= SPEECH_UPDATE_THROTTLE_MS) {
        lastEmitAtRef.current = now;
        emitLiveSpeechUpdate?.({
          interimText: cleanInterim,
          finalText: cleanFinal,
          text: trimmedCombined,
          isFinal: Boolean(isFinal),
          language: sourceLanguage,
          sourceLanguage,
          targetLanguage,
          sequence: currentSeq,
        });
      }

      // Avoid translating interim speech repeatedly: translate only confirmed final transcript segments.
      const textToTranslate = cleanFinal || (isFinal ? trimmedCombined : '');
      if (!textToTranslate) {
        return;
      }

      const finalKey = `${sourceLanguage}->${targetLanguage}:${textToTranslate}`;
      if (textToTranslate === lastFinalTextRef.current && lastTranslatedKeyRef.current === finalKey) {
        return;
      }

      lastFinalTextRef.current = textToTranslate;
      latestFinalTextRef.current = textToTranslate;

      runTranslation({
        text: textToTranslate,
        srcLang: sourceLanguage,
        tgtLang: targetLanguage,
        isFinal: true,
        sequence: currentSeq,
      });
    },
    [emitLiveSpeechUpdate, runTranslation, sourceLanguage, targetLanguage]
  );

  // Re-translate confirmed final speech if either speaker's language preference changes mid-session
  useEffect(() => {
    const clean = latestFinalTextRef.current.trim();
    if (!clean || !socketConnected) return;
    sequenceRef.current += 1;
    const seq = sequenceRef.current;
    runTranslation({
      text: clean,
      srcLang: sourceLanguage,
      tgtLang: targetLanguage,
      isFinal: true,
      sequence: seq,
    });
  }, [runTranslation, socketConnected, sourceLanguage, targetLanguage]);

  const resetLiveSpeech = useCallback(() => {
    queuedRequestRef.current = null;
    lastTranslatedKeyRef.current = '';
    lastFinalTextRef.current = '';
    latestFinalTextRef.current = '';
    sequenceRef.current += 1;
    setLiveSpeech({
      interimText: '',
      finalText: '',
      combinedText: '',
      isFinal: false,
      sourceLanguage,
      targetLanguage,
    });
    setLiveTranslation({
      translatedText: '',
      sourceText: '',
      sourceLanguage,
      targetLanguage,
      status: 'idle',
      sequence: sequenceRef.current,
    });
    if (socketConnected) {
      emitLiveSpeechUpdate?.({
        interimText: '',
        finalText: '',
        text: '',
        isFinal: true,
        language: sourceLanguage,
        sourceLanguage,
        targetLanguage,
        sequence: sequenceRef.current,
      });
    }
  }, [emitLiveSpeechUpdate, socketConnected, sourceLanguage, targetLanguage]);

  return {
    role,
    liveSpeech,
    liveTranslation,
    handleSpeechUpdate,
    resetLiveSpeech,
  };
}
