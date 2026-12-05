import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Send, Volume2, X } from 'lucide-react';
import { MessageInput } from '../components/MessageInput';
import { Navbar } from '../components/Navbar';
import { PictogramCard } from '../components/PictogramCard';
import { ResponsePanel } from '../components/ResponsePanel';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';
import { useCommunication } from '../context/CommunicationContext';
import { COMMUNICATION_OPTIONS } from '../data/communicationOptions';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { useLiveSpeechTranslation } from '../hooks/useLiveSpeechTranslation';
import { useWebRtcCall } from '../hooks/useWebRtcCall';
import { getSpeechLocaleForLanguage } from '../utils/speechVoiceUtils';

export function PatientDashboard() {
  const { language, setLanguage, speechLocale, ttsEnabled } = useAccessibility();
  const { accessToken, user } = useAuth();
  const {
    activePatientRequest,
    clearActivePatientRequest,
    backendConnected,
    isInitialLoading,
    syncError,
    sendPatientRequest,
    confirmPatientUnderstanding,
    repeatPatientResponse,
    requestPlainLanguage,
    submitPatientClarification,
    deletePatientRequest,
  } = useCommunication();

  const webRtc = useWebRtcCall({
    accessToken,
    role: 'patient',
    requestId: activePatientRequest?.id || null,
    preferredLanguage: language,
  });

  const targetStaffLanguage = webRtc.remoteParticipant?.preferredLanguage || 'en';
  const [ttsMuted, setTtsMuted] = useState(false);

  const [selectedIds, setSelectedIds] = useState([]);
  const [customMessage, setCustomMessage] = useState('');
  const [sendFeedback, setSendFeedback] = useState('');
  const [sendError, setSendError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const splitScreenRef = useRef(null);

  const selectedPictograms = useMemo(
    () =>
      selectedIds
        .map((id) => COMMUNICATION_OPTIONS.find((item) => item.id === id))
        .filter(Boolean),
    [selectedIds]
  );

  const composedMessage = useMemo(() => {
    const parts = selectedPictograms.map(
      (item) => (language !== 'en' && item.translations?.[language]) || item.label
    );
    if (customMessage.trim()) {
      parts.push(customMessage.trim());
    }
    return parts.join(' ');
  }, [selectedPictograms, customMessage, language]);

  const liveSpeechTranslator = useLiveSpeechTranslation({
    role: 'patient',
    sourceLanguage: language,
    targetLanguage: targetStaffLanguage,
    socketConnected: webRtc.socketConnected,
    emitLiveSpeechUpdate: webRtc.emitLiveSpeechUpdate,
    emitLiveSpeechTranslate: webRtc.emitLiveSpeechTranslate,
  });

  const speechRecognition = useSpeechRecognition({
    language: speechLocale,
    continuous: true,
    onSpeechUpdate: liveSpeechTranslator.handleSpeechUpdate,
    onTranscript: (transcript) => {
      setCustomMessage(transcript.slice(0, 400));
    },
  });

  const speechSynthesis = useSpeechSynthesis({
    enabled: ttsEnabled,
    language: speechLocale,
  });

  const lastAutoSpokenStaffKeyRef = useRef('');
  const wasInCallRef = useRef(false);

  const { stopListening: stopPatientSpeech, resetTranscript: resetPatientTranscript } =
    speechRecognition;
  const { resetLiveSpeech: resetPatientLiveSpeech } = liveSpeechTranslator;
  const { speak: speakPatientAudio, stop: stopPatientAudio } = speechSynthesis;

  // Automatically speak translated Staff speech audio for the Patient using local browser voices
  useEffect(() => {
    const incoming = webRtc.peerStaffTranslation;
    if (!incoming || !incoming.isFinal || !ttsEnabled || ttsMuted) return;

    const targetLang = incoming.targetLanguage || language || 'en';
    const textToSpeak =
      incoming.translationStatus === 'success' && incoming.translatedText
        ? incoming.translatedText
        : incoming.sourceLanguage === targetLang
          ? incoming.sourceText
          : '';

    if (!textToSpeak || !textToSpeak.trim()) return;

    const speakKey = `${incoming.sequence}:${targetLang}:${textToSpeak.trim()}`;
    if (lastAutoSpokenStaffKeyRef.current === speakKey) return;

    lastAutoSpokenStaffKeyRef.current = speakKey;
    speakPatientAudio(textToSpeak.trim(), getSpeechLocaleForLanguage(targetLang));
  }, [language, speakPatientAudio, ttsEnabled, ttsMuted, webRtc.peerStaffTranslation]);

  // Clear temporary speech transcripts and TTS buffers when the call ends
  useEffect(() => {
    if (wasInCallRef.current && !webRtc.isJoined) {
      stopPatientSpeech();
      resetPatientTranscript();
      resetPatientLiveSpeech();
      stopPatientAudio();
      lastAutoSpokenStaffKeyRef.current = '';
    }
    wasInCallRef.current = Boolean(webRtc.isJoined);
  }, [
    resetPatientLiveSpeech,
    resetPatientTranscript,
    stopPatientAudio,
    stopPatientSpeech,
    webRtc.isJoined,
  ]);

  const togglePictogram = (option) => {
    setSendFeedback('');
    setSendError('');
    setSelectedIds((prev) =>
      prev.includes(option.id)
        ? prev.filter((id) => id !== option.id)
        : [...prev, option.id]
    );
  };

  const removePictogram = (id) => {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleClear = () => {
    setSelectedIds([]);
    setCustomMessage('');
    setSendFeedback('');
    setSendError('');
    liveSpeechTranslator.resetLiveSpeech();
    speechRecognition.resetTranscript();
    speechSynthesis.stop();
  };

  const handleSendRequest = async () => {
    if (!composedMessage.trim() || isSending) return;
    setSendFeedback('');
    setSendError('');
    setIsSending(true);

    try {
      const created = await sendPatientRequest({
        selectedPictograms,
        customMessage,
        language,
      });

      if (created) {
        setSelectedIds([]);
        setCustomMessage('');
        setSendFeedback(`Request ${created.id} sent to hospital staff.`);
        liveSpeechTranslator.resetLiveSpeech();
        speechRecognition.resetTranscript();
        speechSynthesis.stop();
        splitScreenRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } catch (err) {
      setSendError(err?.message || 'Unable to send request right now.');
    } finally {
      setIsSending(false);
    }
  };

  const canSend = selectedPictograms.length > 0 || customMessage.trim().length > 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F6F8] text-[#172B3A]">
      <Navbar variant="patient" />

      {/* Clean Clinical Sub-Header */}
      <div className="border-b border-[#E1E8ED] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-4 py-5 sm:flex-row sm:items-end sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded bg-[#DDF3F0] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#0D6E6B]">
                Patient Communication Bridge
              </span>
              <span
                className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                  backendConnected
                    ? 'bg-[#E6EFF7] text-[#245B85]'
                    : 'bg-[#FEF6E6] text-[#8A5300]'
                }`}
              >
                {backendConnected ? 'Backend Sync Active' : 'Local Fallback Active'}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#172B3A]">
              What would you like to communicate?
            </h1>
            <p className="mt-1 text-sm text-[#516170]">
              Select one or more communication cards, type a message, or use voice input.
            </p>
          </div>

          <Link
            to="/knowledge-hub"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B85] hover:underline"
          >
            <span>Open Knowledge Hub</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Video-Call Split-Screen Communication & Live Translation Area */}
        <div ref={splitScreenRef}>
          <ResponsePanel
            activeRequest={activePatientRequest}
            localParticipantName={user?.fullName || user?.email || 'Patient'}
            webRtc={webRtc}
            patientLanguage={language}
            onChangePatientLanguage={(nextLang) => {
              speechRecognition.stopListening();
              setLanguage(nextLang);
            }}
            liveSpeechState={liveSpeechTranslator.liveSpeech}
            liveTranslationState={liveSpeechTranslator.liveTranslation}
            ttsControls={{
              isSupported: ttsEnabled && speechSynthesis.isSupported,
              isSpeaking: speechSynthesis.isSpeaking,
              isMuted: ttsMuted,
              speechError: speechSynthesis.speechError,
              onToggleMute: () => {
                setTtsMuted((prev) => {
                  const next = !prev;
                  if (next) speechSynthesis.stop();
                  return next;
                });
              },
              onPlayText: (text, targetLang) => {
                if (!ttsMuted && ttsEnabled) {
                  speechSynthesis.speak(text, getSpeechLocaleForLanguage(targetLang || language));
                }
              },
              onStop: speechSynthesis.stop,
            }}
            speechControls={{
              languageCode: language,
              isSupported: speechRecognition.isSupported,
              isListening: speechRecognition.isListening,
              startListening: speechRecognition.startListening,
              stopListening: speechRecognition.stopListening,
              error: speechRecognition.error,
              transcriptPreview: customMessage,
              hasDraft: Boolean(composedMessage.trim()),
              isSending,
              onSendDraft: handleSendRequest,
              onReset: handleClear,
            }}
            isLoading={isInitialLoading}
            syncError={syncError}
            speechSynthesis={speechSynthesis}
            ttsEnabled={ttsEnabled}
            onConfirmUnderstand={confirmPatientUnderstanding}
            onRepeatResponse={repeatPatientResponse}
            onRequestSimpleExplanation={requestPlainLanguage}
            onSubmitClarification={submitPatientClarification}
            onDeleteRequest={async (id) => {
              await deletePatientRequest(id);
              setSendFeedback('Temporary message permanently deleted from the database.');
            }}
            onStartNewRequest={() => {
              clearActivePatientRequest();
              setSendFeedback('');
              setSendError('');
            }}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Quick Communication Cards */}
          <section className="lg:col-span-7" aria-labelledby="pictogram-board-heading">
            <div className="flex items-baseline justify-between gap-2">
              <h2
                id="pictogram-board-heading"
                className="text-xs font-semibold uppercase tracking-wider text-[#516170]"
              >
                Quick Communication Cards
              </h2>
              <span className="text-xs text-[#637381]">
                Tap to combine needs
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {COMMUNICATION_OPTIONS.map((option) => (
                <PictogramCard
                  key={option.id}
                  option={option}
                  isSelected={selectedIds.includes(option.id)}
                  onToggle={togglePictogram}
                />
              ))}
            </div>
          </section>

          {/* Selected Preview & Message Composer */}
          <div className="space-y-4 lg:col-span-5">
            {canSend && (
              <section
                aria-label="Selected message preview"
                className="ab-card rounded-lg border-l-4 border-l-[#159A96] p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#516170]">
                    Message Preview
                  </h2>
                  {selectedPictograms.length > 0 && (
                    <span className="text-xs font-semibold text-[#0D6E6B]">
                      {selectedPictograms.length} selected
                    </span>
                  )}
                </div>

                {selectedPictograms.length > 0 && (
                  <div
                    className="mt-2.5 flex flex-wrap gap-1.5"
                    aria-label="Selected pictogram requests"
                  >
                    {selectedPictograms.map((item) => (
                      <span
                        key={item.id}
                        className="inline-flex items-center gap-1.5 rounded border border-[#A8DFD8] bg-[#DDF3F0] px-2.5 py-1 text-xs font-semibold text-[#0D6E6B]"
                      >
                        <span>{item.label}</span>
                        <button
                          type="button"
                          onClick={() => removePictogram(item.id)}
                          className="rounded p-0.5 text-[#0D6E6B] hover:bg-[#C9EBE7]"
                          aria-label={`Remove ${item.label}`}
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <p className="mt-3 text-base font-semibold text-[#172B3A]">
                  {composedMessage}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!ttsEnabled || !speechSynthesis.isSupported}
                    onClick={() =>
                      speechSynthesis.isSpeaking
                        ? speechSynthesis.stop()
                        : speechSynthesis.speak(composedMessage)
                    }
                    className="ab-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs disabled:opacity-50"
                  >
                    <Volume2 className="h-4 w-4 text-[#245B85]" aria-hidden="true" />
                    <span>{speechSynthesis.isSpeaking ? 'Stop' : 'Speak Preview'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isSending}
                    onClick={handleSendRequest}
                    className="ab-btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-4 py-1.5 text-sm disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{isSending ? 'Sending...' : 'Send Request'}</span>
                  </button>
                </div>
              </section>
            )}

            <MessageInput
              value={customMessage}
              onChange={(val) => {
                setSendError('');
                setCustomMessage(val);
              }}
              onClear={handleClear}
              onSend={handleSendRequest}
              speechRecognition={speechRecognition}
              speechSynthesis={speechSynthesis}
              ttsEnabled={ttsEnabled}
              previewTextForSpeech={composedMessage}
              canSend={canSend && !isSending}
            />

            {sendError && (
              <div
                className="flex items-start gap-2 rounded-md border border-[#E8B8B4] bg-[#FDF0EF] px-3.5 py-2.5 text-sm font-semibold text-[#9E2A22]"
                role="alert"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{sendError}</span>
              </div>
            )}

            {sendFeedback && (
              <p
                className="rounded-md border border-[#A8DFD8] bg-[#DDF3F0] px-3.5 py-2.5 text-sm font-semibold text-[#0D6E6B]"
                role="status"
                aria-live="polite"
              >
                {sendFeedback}
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
