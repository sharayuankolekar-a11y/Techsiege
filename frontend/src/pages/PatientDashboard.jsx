import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Info,
  Send,
  Volume2,
  X,
} from 'lucide-react';
import { MessageInput } from '../components/MessageInput';
import { Navbar } from '../components/Navbar';
import PictogramBoard from '../components/PictogramBoard';
import ServiceMode, { getServiceRequestLabel } from '../components/ServiceMode';
import RequestSummary from '../components/RequestSummary';
import { ResponsePanel } from '../components/ResponsePanel';
import { useAccessibility } from '../context/AccessibilityContext';
import { useCommunication } from '../context/CommunicationContext';
import { COMMUNICATION_OPTIONS } from '../data/communicationOptions';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';

const VOICE_MESSAGE_LABELS = {
  en: 'Voice recording attached',
  kn: 'ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್ ಲಗತ್ತಿಸಲಾಗಿದೆ',
  hi: 'आवाज़ की रिकॉर्डिंग संलग्न है',
};

export function PatientDashboard() {
  const { language, setLanguage, speechLocale, ttsEnabled } = useAccessibility();
  const {
    activePatientRequest,
    clearActivePatientRequest,
    sendPatientRequest,
    confirmPatientUnderstanding,
    requestPlainLanguage,
    submitPatientClarification,
  } = useCommunication();

  const [selectedIds, setSelectedIds] = useState([]);
  const [customMessage, setCustomMessage] = useState('');
  const [sendFeedback, setSendFeedback] = useState('');
  const [serviceSelection, setServiceSelection] = useState({ mode: null, request: null, requestLabel: '' });
  const voiceRecorder = useVoiceRecorder();
  const serviceRequestLabel = getServiceRequestLabel(serviceSelection.mode, serviceSelection.request, language);

  const selectedPictograms = useMemo(
    () =>
      selectedIds
        .map((id) => COMMUNICATION_OPTIONS.find((item) => item.id === id))
        .filter(Boolean),
    [selectedIds]
  );

  const composedMessage = useMemo(() => {
    const parts = selectedPictograms.map((item) => item.messages?.[language] ?? item.label);
    if (customMessage.trim()) {
      parts.push(customMessage.trim());
    }
    return parts.join(' ');
  }, [selectedPictograms, customMessage, language]);

  const speechRecognition = useSpeechRecognition({
    language: speechLocale,
    onTranscript: (transcript) => {
      setCustomMessage(transcript.slice(0, 400));
    },
  });

  const speechSynthesis = useSpeechSynthesis({
    enabled: ttsEnabled,
    language: speechLocale,
  });

  const removePictogram = (id) => {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleClear = () => {
    setSelectedIds([]);
    setCustomMessage('');
    setSendFeedback('');
    speechSynthesis.stop();
    voiceRecorder.clearRecording();
  };

  const handleSendRequest = () => {
    if ((!composedMessage.trim() && !voiceRecorder.audioDataUrl) || voiceRecorder.isRecording || voiceRecorder.isPreparing || !serviceSelection.mode || !serviceSelection.request) return;

    const created = sendPatientRequest({
      selectedPictograms,
      customMessage,
      message: composedMessage.trim() || VOICE_MESSAGE_LABELS[language] || VOICE_MESSAGE_LABELS.en,
      voiceRecording: voiceRecorder.audioDataUrl,
      language,
      mode: serviceSelection.mode,
      serviceRequest: serviceRequestLabel,
    });

    if (created) {
      const targetTeam = serviceSelection.mode === 'public_service' ? 'public service staff' : 'hospital staff';
      setSelectedIds([]);
      setCustomMessage('');
      setServiceSelection({ mode: null, request: null, requestLabel: '' });
      setSendFeedback(`Request ${created.id} sent to ${targetTeam}.`);
      speechSynthesis.stop();
      voiceRecorder.clearRecording();
    }
  };

  const handleReviewRequest = () => {
    document.getElementById('request-summary')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const canSend = selectedPictograms.length > 0 || customMessage.trim().length > 0 || Boolean(voiceRecorder.audioDataUrl);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant="patient" />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        {/* Prototype session banner */}
        <div className="flex flex-col justify-between gap-2 rounded-2xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-sm text-slate-700 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[#0F294A]">Local Demo Mode:</strong>{' '}
              Messages stay in browser memory for this session and sync directly with the Staff Dashboard.
            </span>
          </div>
          <Link
            to="/staff"
            className="inline-flex items-center gap-1 font-semibold text-[#0F294A] hover:underline"
          >
            <span>Open Staff Dashboard</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Welcome area */}
        <section aria-labelledby="patient-welcome-heading">
          <h1
            id="patient-welcome-heading"
            className="text-2xl font-bold tracking-tight text-[#0F294A] sm:text-3xl"
          >
            What would you like to communicate?
          </h1>
          <p className="mt-1.5 text-base text-slate-600">
            Choose an option below or type your own message.
          </p>
        </section>

        <PictogramBoard
          language={language}
          selectedId={selectedIds[0] ?? null}
          onLanguageChange={setLanguage}
          onSelectionChange={(option) => {
            setSendFeedback('');
            setSelectedIds([option.id]);
          }}
          onConfirm={handleReviewRequest}
        />

        <ServiceMode
          language={language}
          value={serviceSelection}
          onRequestChange={(selection) => {
            setServiceSelection(selection);
          }}
        />

        {/* Selected Message Preview */}
        <section
          aria-label="Selected message preview"
          className="ab-card rounded-2xl p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Selected Message Preview
            </h2>
            {selectedPictograms.length > 0 && (
              <span className="text-xs font-semibold text-[#0D7A73]">
                {selectedPictograms.length} card{selectedPictograms.length > 1 ? 's' : ''} selected
              </span>
            )}
          </div>

          {!canSend ? (
            <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-sm text-slate-500">
              No cards or text selected yet. Tap any communication card above or type a message below.
            </p>
          ) : (
            <div className="mt-3 space-y-4">
              {selectedPictograms.length > 0 && (
                <div className="flex flex-wrap gap-2" aria-label="Selected pictogram requests">
                  {selectedPictograms.map((item) => {
                    const chipLabel = item.labels?.[language] ?? item.messages?.[language] ?? item.label;
                    return (
                      <span
                        key={item.id}
                        className="inline-flex items-center gap-2 rounded-full border border-[#0F294A]/20 bg-sky-50 px-3.5 py-1.5 text-sm font-semibold text-[#0F294A]"
                      >
                        <span>{chipLabel}</span>
                        <button
                          type="button"
                          onClick={() => removePictogram(item.id)}
                          className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-slate-700 hover:bg-slate-200"
                          aria-label={`Remove ${chipLabel}`}
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Message to send
                  </p>
                  <p className="mt-1 text-lg font-semibold text-slate-900">
                    {composedMessage || (voiceRecorder.audioDataUrl ? VOICE_MESSAGE_LABELS[language] || VOICE_MESSAGE_LABELS.en : '')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={!ttsEnabled || !speechSynthesis.isSupported || !composedMessage.trim()}
                    onClick={() =>
                      speechSynthesis.isSpeaking
                        ? speechSynthesis.stop()
                        : speechSynthesis.speak(composedMessage)
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
                  >
                    <Volume2 className="h-4 w-4 text-[#0D7A73]" aria-hidden="true" />
                    <span>{speechSynthesis.isSpeaking ? 'Stop Audio' : 'Speak Preview'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReviewRequest}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0D7A73] px-5 py-2.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#0b655f]"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Review Request</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {sendFeedback && (
            <p
              className="mt-3 text-sm font-semibold text-[#0D7A73]"
              role="status"
              aria-live="polite"
            >
              {sendFeedback}
            </p>
          )}
        </section>

        {/* B, C, D. Custom Text Message + Speech Input + Text-to-Speech */}
        <MessageInput
          value={customMessage}
          onChange={setCustomMessage}
          onClear={handleClear}
          onSend={handleReviewRequest}
          speechRecognition={speechRecognition}
          speechSynthesis={speechSynthesis}
          ttsEnabled={ttsEnabled}
          previewTextForSpeech={composedMessage}
          canSend={canSend}
          language={language}
          audioRecording={voiceRecorder.audioDataUrl}
          recordingError={voiceRecorder.error}
          isRecording={voiceRecorder.isRecording}
          isPreparingRecording={voiceRecorder.isPreparing}
          recordingDuration={voiceRecorder.durationSeconds}
          onStartRecording={voiceRecorder.startRecording}
          onStopRecording={voiceRecorder.stopRecording}
          onRemoveRecording={voiceRecorder.clearRecording}
        />

        <div id="request-summary" className="scroll-mt-8">
          <RequestSummary
            message={composedMessage.trim() || (voiceRecorder.audioDataUrl ? VOICE_MESSAGE_LABELS[language] || VOICE_MESSAGE_LABELS.en : '')}
            mode={serviceSelection.mode}
            serviceRequest={serviceRequestLabel}
            language={language}
            onConfirm={handleSendRequest}
            disabled={!canSend || voiceRecorder.isRecording || voiceRecorder.isPreparing}
          />
        </div>

        {/* E, F. Status & Staff Response Panel */}
        <ResponsePanel
          activeRequest={activePatientRequest}
          speechSynthesis={speechSynthesis}
          ttsEnabled={ttsEnabled}
          onConfirmUnderstand={confirmPatientUnderstanding}
          onRequestSimpleExplanation={requestPlainLanguage}
          onSubmitClarification={submitPatientClarification}
          onStartNewRequest={() => {
            clearActivePatientRequest();
            setSendFeedback('');
          }}
          language={language}
        />
      </main>
    </div>
  );
}
