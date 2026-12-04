import { useCallback, useEffect, useRef, useState } from 'react';

const MAX_RECORDING_MS = 60_000;
const MAX_RECORDING_BYTES = 8 * 1024 * 1024;

export function useVoiceRecorder() {
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const discardRecordingRef = useRef(false);
  const generationRef = useRef(0);
  const timerRef = useRef(null);
  const startedAtRef = useRef(0);
  const [audioDataUrl, setAudioDataUrl] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [error, setError] = useState('');

  const stopTracks = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const stopRecording = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder?.state === 'recording') recorder.stop();
  }, []);

  const clearRecording = useCallback(() => {
    generationRef.current += 1;
    discardRecordingRef.current = true;
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setAudioDataUrl('');
    setDurationSeconds(0);
    setError('');
    setIsRecording(false);
    setIsPreparing(false);
  }, []);

  const startRecording = useCallback(async () => {
    const generation = generationRef.current + 1;
    generationRef.current = generation;
    setError('');
    discardRecordingRef.current = false;
    setAudioDataUrl('');
    setDurationSeconds(0);

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError('unsupported');
      return;
    }

    setIsPreparing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (generation !== generationRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const mimeType = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
      ].find((type) => MediaRecorder.isTypeSupported?.(type));
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      let recorderInterval = null;
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data?.size) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        if (generation !== generationRef.current) return;
        setError('failed');
        setIsRecording(false);
        setIsPreparing(false);
        stream.getTracks().forEach((track) => track.stop());
        if (streamRef.current === stream) streamRef.current = null;
      };
      recorder.onstop = () => {
        if (recorderInterval) window.clearInterval(recorderInterval);
        if (timerRef.current === recorderInterval) timerRef.current = null;
        stream.getTracks().forEach((track) => track.stop());
        if (streamRef.current === stream) streamRef.current = null;

        if (discardRecordingRef.current || generation !== generationRef.current) {
          chunksRef.current = [];
          return;
        }
        setIsRecording(false);
        setIsPreparing(true);

        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        chunksRef.current = [];
        if (!blob.size) {
          setError('empty');
          setIsPreparing(false);
          return;
        }
        if (blob.size > MAX_RECORDING_BYTES) {
          setError('too-large');
          setIsPreparing(false);
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          if (generation !== generationRef.current) return;
          setAudioDataUrl(typeof reader.result === 'string' ? reader.result : '');
          setIsPreparing(false);
        };
        reader.onerror = () => {
          if (generation !== generationRef.current) return;
          setError('failed');
          setIsPreparing(false);
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      startedAtRef.current = Date.now();
      setIsRecording(true);
      setIsPreparing(false);
      recorderInterval = window.setInterval(() => {
        const elapsed = Date.now() - startedAtRef.current;
        setDurationSeconds(Math.min(60, Math.floor(elapsed / 1000)));
        if (elapsed >= MAX_RECORDING_MS && recorder.state === 'recording') recorder.stop();
      }, 250);
      timerRef.current = recorderInterval;
    } catch (caught) {
      if (generation !== generationRef.current) return;
      stopTracks();
      setIsPreparing(false);
      setError(
        caught?.name === 'NotAllowedError' || caught?.name === 'PermissionDeniedError'
          ? 'permission-denied'
          : 'device-error'
      );
    }
  }, [stopTracks]);

  useEffect(() => () => {
    generationRef.current += 1;
    discardRecordingRef.current = true;
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    stopTracks();
  }, [stopTracks]);

  return {
    audioDataUrl,
    clearRecording,
    durationSeconds,
    error,
    isPreparing,
    isRecording,
    startRecording,
    stopRecording,
  };
}
