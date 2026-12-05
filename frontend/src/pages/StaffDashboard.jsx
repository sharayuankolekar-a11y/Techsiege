import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, MessageSquare, RotateCcw, Send } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { RequestCard } from '../components/RequestCard';
import { SplitScreenCommunication } from '../components/SplitScreenCommunication';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';
import { useCommunication } from '../context/CommunicationContext';
import { QUICK_RESPONSES } from '../data/quickResponses';
import { useLiveSpeechTranslation } from '../hooks/useLiveSpeechTranslation';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { useWebRtcCall } from '../hooks/useWebRtcCall';
import { getSpeechLocaleForLanguage } from '../utils/speechVoiceUtils';

export function StaffDashboard() {
  const { ttsEnabled } = useAccessibility();
  const { accessToken, user } = useAuth();
  const {
    requests,
    stats,
    backendConnected,
    isInitialLoading,
    syncError,
    sendStaffResponse,
    resetDemoSession,
  } = useCommunication();

  const [filter, setFilter] = useState('all');
  const [selectedRequestId, setSelectedRequestId] = useState(
    () => requests[0]?.id || null
  );
  const [responseDraft, setResponseDraft] = useState('');
  const [staffLanguage, setStaffLanguage] = useState('en');
  const [patientLanguageOverride, setPatientLanguageOverride] = useState(null);
  const [staffSpokenDraft, setStaffSpokenDraft] = useState('');
  const [ttsMuted, setTtsMuted] = useState(false);
  const [sentConfirmation, setSentConfirmation] = useState('');
  const [deliveryError, setDeliveryError] = useState('');
  const [isSendingResponse, setIsSendingResponse] = useState(false);
  const lastDraftTargetIdRef = useRef(null);

  useEffect(() => {
    if (requests.length === 0) {
      if (selectedRequestId !== null) {
        setSelectedRequestId(null);
      }
      return;
    }

    if (!requests.some((r) => r.id === selectedRequestId)) {
      setSelectedRequestId(requests[0].id);
    }
  }, [requests, selectedRequestId]);

  const filteredRequests = useMemo(() => {
    if (filter === 'pending') {
      return requests.filter((r) => r.status === 'pending');
    }
    if (filter === 'responded') {
      return requests.filter((r) => r.status === 'responded');
    }
    return requests;
  }, [filter, requests]);

  const selectedRequest = useMemo(
    () => requests.find((r) => r.id === selectedRequestId) || null,
    [requests, selectedRequestId]
  );

  const webRtc = useWebRtcCall({
    accessToken,
    role: 'staff',
    requestId: selectedRequest?.id || null,
    preferredLanguage: staffLanguage,
  });

  const patientTargetLanguage =
    patientLanguageOverride ||
    webRtc.remoteParticipant?.preferredLanguage ||
    selectedRequest?.language ||
    'en';

  useEffect(() => {
    setPatientLanguageOverride(null);
  }, [selectedRequest?.id, webRtc.remoteParticipant?.preferredLanguage]);

  const staffSpeechTranslator = useLiveSpeechTranslation({
    role: 'staff',
    sourceLanguage: staffLanguage,
    targetLanguage: patientTargetLanguage,
    socketConnected: webRtc.socketConnected,
    emitLiveSpeechUpdate: webRtc.emitLiveSpeechUpdate,
    emitLiveSpeechTranslate: webRtc.emitLiveSpeechTranslate,
  });

  const staffSpeechRecognition = useSpeechRecognition({
    language: getSpeechLocaleForLanguage(staffLanguage),
    continuous: true,
    onSpeechUpdate: staffSpeechTranslator.handleSpeechUpdate,
    onTranscript: (transcript) => {
      setStaffSpokenDraft(transcript.slice(0, 500));
    },
  });

  const staffSpeechSynthesis = useSpeechSynthesis({
    enabled: ttsEnabled && !ttsMuted,
    language: getSpeechLocaleForLanguage(staffLanguage),
  });

  const wasInCallRef = useRef(false);

  const { stopListening: stopStaffSpeech, resetTranscript: resetStaffTranscript } =
    staffSpeechRecognition;
  const { resetLiveSpeech: resetStaffLiveSpeech } = staffSpeechTranslator;
  const { stop: stopStaffAudio } = staffSpeechSynthesis;

  // Clear temporary staff speech transcripts and audio when the call ends
  useEffect(() => {
    if (wasInCallRef.current && !webRtc.isJoined) {
      stopStaffSpeech();
      resetStaffTranscript();
      resetStaffLiveSpeech();
      stopStaffAudio();
      setStaffSpokenDraft('');
    }
    wasInCallRef.current = Boolean(webRtc.isJoined);
  }, [
    resetStaffLiveSpeech,
    resetStaffTranscript,
    stopStaffAudio,
    stopStaffSpeech,
    webRtc.isJoined,
  ]);

  const handleSendSpokenStaffReply = async () => {
    const textToSend = (
      staffLanguage === 'en'
        ? staffSpokenDraft
        : staffSpeechTranslator.liveTranslation.targetLanguage === 'en' &&
            staffSpeechTranslator.liveTranslation.translatedText
          ? staffSpeechTranslator.liveTranslation.translatedText
          : staffSpokenDraft
    ).trim();

    if (!selectedRequest || !textToSend || isSendingResponse) return;

    setSentConfirmation('');
    setDeliveryError('');
    setIsSendingResponse(true);

    try {
      const updated = await sendStaffResponse(selectedRequest.id, textToSend);
      if (updated) {
        setResponseDraft(updated.staffResponse || textToSend);
        setStaffSpokenDraft('');
        staffSpeechTranslator.resetLiveSpeech();
        staffSpeechRecognition.resetTranscript();
        setSentConfirmation(
          `Response sent to ${updated.id}. Visible on the Patient Dashboard.`
        );
      }
    } catch (err) {
      setDeliveryError(err?.message || 'Unable to send staff response.');
    } finally {
      setIsSendingResponse(false);
    }
  };

  useEffect(() => {
    if (!selectedRequest) {
      lastDraftTargetIdRef.current = null;
      return;
    }
    if (lastDraftTargetIdRef.current !== selectedRequest.id) {
      lastDraftTargetIdRef.current = selectedRequest.id;
      setResponseDraft(selectedRequest.staffResponse || '');
      setSentConfirmation('');
      setDeliveryError('');
    }
  }, [selectedRequest]);

  const handleOpenRequest = (requestId) => {
    setSelectedRequestId(requestId);
    setPatientLanguageOverride(null);
    setStaffSpokenDraft('');
    staffSpeechTranslator.resetLiveSpeech();
    setSentConfirmation('');
    setDeliveryError('');
    const target = requests.find((r) => r.id === requestId);
    lastDraftTargetIdRef.current = requestId;
    setResponseDraft(target?.staffResponse || '');
  };

  const handleQuickResponseClick = (quickText) => {
    setSentConfirmation('');
    setDeliveryError('');
    setResponseDraft(quickText);
  };

  const handleSendResponse = async (event) => {
    event.preventDefault();
    if (!selectedRequest || !responseDraft.trim() || isSendingResponse) return;

    setSentConfirmation('');
    setDeliveryError('');
    setIsSendingResponse(true);

    try {
      const updated = await sendStaffResponse(selectedRequest.id, responseDraft);
      if (updated) {
        setSentConfirmation(
          `Response sent to ${updated.id}. Visible on the Patient Dashboard.`
        );
      }
    } catch (err) {
      setDeliveryError(err?.message || 'Unable to send staff response.');
    } finally {
      setIsSendingResponse(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F6F8] text-[#172B3A]">
      <Navbar variant="staff" />

      {/* Staff Operations Command Header */}
      <div className="border-b border-[#E1E8ED] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded bg-[#E6EFF7] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#245B85]">
                Clinical Staff Console
              </span>
              <span
                className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                  backendConnected
                    ? 'bg-[#DDF3F0] text-[#0D6E6B]'
                    : 'bg-[#FEF6E6] text-[#8A5300]'
                }`}
              >
                {backendConnected ? 'Backend Connected' : 'Local Mode'}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#172B3A]">
              Staff Operations Dashboard
            </h1>
            <p className="mt-1 text-sm text-[#516170]">
              Review incoming visitor requests and send clear, plain-language replies.
            </p>
          </div>

          <button
            type="button"
            onClick={async () => {
              await resetDemoSession();
              setResponseDraft('');
              setSentConfirmation('');
            }}
            className="ab-btn-secondary inline-flex min-h-[40px] items-center gap-2 self-start rounded-md px-3.5 py-2 text-xs sm:self-center"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#245B85]" aria-hidden="true" />
            <span>Reset Demo Session</span>
          </button>
        </div>
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Unified Live KPI Bar */}
        <section
          aria-label="Request summary metrics"
          className="ab-card grid grid-cols-1 divide-y divide-[#E1E8ED] rounded-lg sm:grid-cols-3 sm:divide-x sm:divide-y-0"
        >
          <div className="px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#637381]">
              Total Requests
            </p>
            <p className="mt-1 text-2xl font-bold text-[#142B4A]">{stats.total}</p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#637381]">
              Pending Reply
            </p>
            <p className="mt-1 text-2xl font-bold text-[#8A5300]">{stats.pending}</p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#637381]">
              Responded
            </p>
            <p className="mt-1 text-2xl font-bold text-[#0D6E6B]">{stats.responded}</p>
          </div>
        </section>

        {/* Master-Detail Split-Screen Workspace */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Queue */}
          <section className="space-y-3 lg:col-span-4" aria-labelledby="incoming-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="incoming-heading"
                className="text-xs font-semibold uppercase tracking-wider text-[#516170]"
              >
                Incoming Queue
              </h2>

              <div className="flex items-center gap-1 rounded-md border border-[#E1E8ED] bg-[#FFFFFF] p-0.5">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'responded', label: 'Responded' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                      filter === tab.id
                        ? 'bg-[#142B4A] text-[#FFFFFF]'
                        : 'text-[#516170] hover:bg-[#F3F6F8]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredRequests.length === 0 ? (
              <div className="ab-card rounded-lg p-8 text-center">
                <MessageSquare className="mx-auto h-7 w-7 text-[#637381]" aria-hidden="true" />
                <p className="mt-2.5 text-sm font-semibold text-[#172B3A]">
                  No requests in this view
                </p>
                <p className="mt-1 text-xs text-[#516170]">
                  Switch filters or submit a request from the Patient View.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredRequests.map((req) => (
                  <RequestCard
                    key={req.id}
                    request={req}
                    isSelected={selectedRequest?.id === req.id}
                    onOpen={handleOpenRequest}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Right Split-Screen Communication & Reply Editor */}
          <section className="lg:col-span-8" aria-labelledby="details-heading">
            <h2 id="details-heading" className="sr-only">
              Split-screen patient message and staff communication
            </h2>
            <div className="lg:sticky lg:top-20">
              <SplitScreenCommunication
                request={selectedRequest}
                role="staff"
                localParticipantName={user?.fullName || user?.email || 'Hospital Staff'}
                webRtc={webRtc}
                patientLanguage={patientTargetLanguage}
                onChangePatientLanguage={(nextLang) => {
                  setPatientLanguageOverride(nextLang);
                }}
                staffLanguage={staffLanguage}
                onChangeStaffLanguage={(nextLang) => {
                  staffSpeechRecognition.stopListening();
                  setStaffLanguage(nextLang);
                }}
                staffLiveSpeech={staffSpeechTranslator.liveSpeech}
                staffLiveTranslation={staffSpeechTranslator.liveTranslation}
                staffSpeechControls={{
                  languageCode: staffLanguage,
                  isSupported: staffSpeechRecognition.isSupported,
                  isListening: staffSpeechRecognition.isListening,
                  startListening: staffSpeechRecognition.startListening,
                  stopListening: staffSpeechRecognition.stopListening,
                  error: staffSpeechRecognition.error,
                  hasDraft: Boolean(staffSpokenDraft.trim()),
                  isSending: isSendingResponse,
                  onInsertDraft: () => {
                    setResponseDraft(staffSpokenDraft);
                    setSentConfirmation('');
                    setDeliveryError('');
                  },
                  onSendDraft: selectedRequest ? handleSendSpokenStaffReply : null,
                  onReset: () => {
                    setStaffSpokenDraft('');
                    staffSpeechTranslator.resetLiveSpeech();
                    staffSpeechRecognition.resetTranscript();
                  },
                }}
                ttsControls={{
                  isSupported: ttsEnabled && staffSpeechSynthesis.isSupported,
                  isSpeaking: staffSpeechSynthesis.isSpeaking,
                  isMuted: ttsMuted,
                  speechError: staffSpeechSynthesis.speechError,
                  onToggleMute: () => {
                    setTtsMuted((prev) => {
                      const next = !prev;
                      if (next) staffSpeechSynthesis.stop();
                      return next;
                    });
                  },
                  onPlayText: (text, targetLang) => {
                    if (!ttsMuted && ttsEnabled) {
                      staffSpeechSynthesis.speak(
                        text,
                        getSpeechLocaleForLanguage(targetLang || staffLanguage)
                      );
                    }
                  },
                  onStop: staffSpeechSynthesis.stop,
                }}
                isLoading={isInitialLoading}
                syncError={syncError}
                emptyDescription="Select a request from the incoming queue to view the split-screen video consultation, inspect translations, and send a reply."
                liveTranslationFooter={
                  selectedRequest ? (
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#637381]">
                          Quick Replies
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {QUICK_RESPONSES.map((text) => (
                            <button
                              key={text}
                              type="button"
                              onClick={() => handleQuickResponseClick(text)}
                              className="ab-btn-secondary min-h-[36px] rounded-md px-3 py-1.5 text-left text-xs font-medium"
                            >
                              {text}
                            </button>
                          ))}
                        </div>
                      </div>

                      <form
                        onSubmit={handleSendResponse}
                        className="space-y-3 border-t border-[#E1E8ED] pt-4"
                      >
                        <label
                          htmlFor="staff-response-textarea"
                          className="block text-sm font-semibold text-[#172B3A]"
                        >
                          Staff Response
                        </label>
                        <textarea
                          id="staff-response-textarea"
                          rows={3}
                          value={responseDraft}
                          onChange={(e) => {
                            setSentConfirmation('');
                            setDeliveryError('');
                            setResponseDraft(e.target.value);
                          }}
                          placeholder="Write a clear, calm instruction (e.g., Please go to counter number 3 with your appointment slip.)"
                          className="ab-input w-full resize-y rounded-md p-3 text-sm"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs text-[#637381]">
                            Keep sentences short and direct.
                          </span>

                          <button
                            type="submit"
                            disabled={!responseDraft.trim() || isSendingResponse}
                            className="ab-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-md px-5 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Send className="h-4 w-4" aria-hidden="true" />
                            <span>{isSendingResponse ? 'Sending...' : 'Send Response'}</span>
                          </button>
                        </div>
                      </form>

                      {deliveryError && (
                        <div
                          className="flex items-start gap-2 rounded-md border border-[#E8B8B4] bg-[#FDF0EF] px-3.5 py-2.5 text-xs font-semibold text-[#9E2A22]"
                          role="alert"
                        >
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{deliveryError}</span>
                        </div>
                      )}

                      {sentConfirmation && (
                        <div
                          className="flex items-center gap-2 rounded-md border border-[#A8DFD8] bg-[#DDF3F0] px-3.5 py-2.5 text-sm font-semibold text-[#0D6E6B]"
                          role="status"
                          aria-live="polite"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#159A96]" aria-hidden="true" />
                          <span>{sentConfirmation}</span>
                        </div>
                      )}
                    </div>
                  ) : null
                }
              />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
