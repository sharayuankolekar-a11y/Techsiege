import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Send,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { getSpeechLocaleForLanguage } from '../utils/speechVoiceUtils';
import { SplitScreenCommunication } from './SplitScreenCommunication';

export function ResponsePanel({
  activeRequest,
  localParticipantName = '',
  webRtc = null,
  patientLanguage = 'en',
  onChangePatientLanguage = null,
  speechControls = null,
  liveSpeechState = null,
  liveTranslationState = null,
  ttsControls = null,
  isLoading = false,
  syncError = '',
  speechSynthesis,
  ttsEnabled,
  onConfirmUnderstand,
  onRepeatResponse,
  onRequestSimpleExplanation,
  onSubmitClarification,
  onDeleteRequest,
  onStartNewRequest,
}) {
  const [showCorrectionBox, setShowCorrectionBox] = useState(false);
  const [correctionText, setCorrectionText] = useState('');
  const [speechNotice, setSpeechNotice] = useState('');
  const [actionStatusMessage, setActionStatusMessage] = useState('');
  const [panelError, setPanelError] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);
  const [isRepeating, setIsRepeating] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const [isSubmittingClarification, setIsSubmittingClarification] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setShowCorrectionBox(false);
    setCorrectionText('');
    setSpeechNotice('');
    setActionStatusMessage('');
    setPanelError('');
  }, [activeRequest?.id]);

  const hasResponse = Boolean(activeRequest?.staffResponse);
  const requestLanguage = activeRequest?.language || 'en';
  const responseLocale = getSpeechLocaleForLanguage(requestLanguage);
  const hasTranslatedResponse =
    requestLanguage !== 'en' &&
    activeRequest?.staffResponseTranslationStatus !== 'unavailable' &&
    Boolean(activeRequest?.translatedStaffResponse);
  const primaryResponseText = hasTranslatedResponse
    ? activeRequest?.translatedStaffResponse
    : activeRequest?.staffResponse || '';
  const effectiveSpeechLocale = hasTranslatedResponse
    ? responseLocale
    : getSpeechLocaleForLanguage('en');

  const handleConfirmUnderstand = async () => {
    if (!activeRequest || !onConfirmUnderstand) return;
    setPanelError('');
    setSpeechNotice('');
    setActionStatusMessage('');
    setIsConfirming(true);
    try {
      await onConfirmUnderstand(activeRequest.id);
      setActionStatusMessage('Your confirmation has been sent to the staff member.');
    } catch (err) {
      setPanelError(err?.message || 'Unable to confirm understanding.');
    } finally {
      setIsConfirming(false);
    }
  };

  const handleRepeat = async () => {
    if (!activeRequest) return;
    setSpeechNotice('');
    setPanelError('');
    setActionStatusMessage('');

    if (speechSynthesis.isSpeaking) {
      speechSynthesis.stop();
      return;
    }

    setIsRepeating(true);
    try {
      if (onRepeatResponse) {
        await onRepeatResponse(activeRequest.id);
      }
      setActionStatusMessage('Your repeat request has been sent to the staff member.');

      if (!ttsEnabled) {
        setSpeechNotice(
          'Audio playback is currently turned off in Accessibility Settings.'
        );
        return;
      }
      if (!speechSynthesis.isSupported) {
        setSpeechNotice('Audio playback is unsupported in this browser.');
        return;
      }
      const started = speechSynthesis.speak(primaryResponseText, effectiveSpeechLocale);
      if (!started) {
        setSpeechNotice(
          `No local browser voice is available for ${effectiveSpeechLocale}. Private response audio is not sent externally; please read the translated text above.`
        );
      }
    } catch (err) {
      setPanelError(err?.message || 'Unable to notify staff of repeat request.');
    } finally {
      setIsRepeating(false);
    }
  };

  const handleExplainSimply = async () => {
    if (!activeRequest || !onRequestSimpleExplanation) return;
    setPanelError('');
    setSpeechNotice('');
    setActionStatusMessage('');
    setIsSimplifying(true);
    try {
      const updated = await onRequestSimpleExplanation(activeRequest.id);
      if (updated?.explanationSource === 'backend-ai') {
        setActionStatusMessage('Your request for a simpler explanation has been submitted.');
      } else {
        setPanelError(
          'Unable to reach the server to save simplification. Showing an offline summary only.'
        );
      }
    } catch (err) {
      setPanelError(err?.message || 'Plain-language simplification failed.');
    } finally {
      setIsSimplifying(false);
    }
  };

  const handleCorrectionSubmit = async (event) => {
    event.preventDefault();
    if (!activeRequest || !onSubmitClarification || !correctionText.trim()) return;
    setPanelError('');
    setSpeechNotice('');
    setActionStatusMessage('');
    setIsSubmittingClarification(true);
    try {
      await onSubmitClarification(activeRequest.id, correctionText);
      setCorrectionText('');
      setShowCorrectionBox(false);
      setActionStatusMessage('The staff member has been notified that you need clarification.');
    } catch (err) {
      setPanelError(err?.message || 'Unable to submit clarification.');
    } finally {
      setIsSubmittingClarification(false);
    }
  };

  const handleDelete = async () => {
    if (!activeRequest || !onDeleteRequest) return;
    setPanelError('');
    setActionStatusMessage('');
    setIsDeleting(true);
    try {
      await onDeleteRequest(activeRequest.id);
    } catch (err) {
      setPanelError(err?.message || 'Unable to delete temporary message.');
    } finally {
      setIsDeleting(false);
    }
  };

  const headerActions = activeRequest ? (
    <div className="flex flex-wrap items-center gap-2">
      {onStartNewRequest && (
        <button
          type="button"
          onClick={onStartNewRequest}
          className="inline-flex min-h-[32px] items-center gap-1 rounded border border-[#2C4F7B] bg-[#1B365D] px-2.5 py-1 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#24497D]"
        >
          <span>New Request</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  ) : null;

  const leftFooter = activeRequest ? (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-[11px] font-medium text-[#637381]">
        Visible only to your account and authorised hospital staff.
      </span>
      {onDeleteRequest && (
        <button
          type="button"
          disabled={isDeleting}
          onClick={handleDelete}
          className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded border border-[#E8B8B4] bg-[#FDF0EF] px-3 py-1 text-xs font-semibold text-[#9E2A22] transition-colors hover:bg-[#F9DFDD] disabled:opacity-50"
          aria-label="Delete my temporary message from server"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isDeleting ? 'Deleting...' : 'Delete Message'}</span>
        </button>
      )}
    </div>
  ) : null;

  const rightFooter = hasResponse ? (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-bold text-[#142B4A]">
          Did you understand the response?
        </h3>
        <p className="mt-0.5 text-xs text-[#516170]">
          Choose an action below to confirm or ask hospital staff for help.
        </p>
      </div>

      {speechNotice && (
        <p className="text-xs font-medium text-[#8A5300]" role="status">
          {speechNotice}
        </p>
      )}

      {panelError && (
        <p
          className="rounded border border-[#E8B8B4] bg-[#FDF0EF] px-3 py-2 text-xs font-semibold text-[#9E2A22]"
          role="alert"
        >
          {panelError}
        </p>
      )}

      {actionStatusMessage && (
        <div
          className="flex items-center gap-2 rounded-md border border-[#A8DFD8] bg-[#DDF3F0] px-3.5 py-2.5 text-xs font-semibold text-[#0D6E6B]"
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#159A96]" aria-hidden="true" />
          <span>{actionStatusMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={handleConfirmUnderstand}
          disabled={isConfirming}
          className="ab-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm disabled:opacity-60"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isConfirming ? 'Confirming...' : 'I understand.'}</span>
        </button>

        <button
          type="button"
          onClick={handleRepeat}
          disabled={isRepeating}
          className="ab-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm disabled:opacity-60"
        >
          {speechSynthesis.isSpeaking ? (
            <>
              <Square className="h-4 w-4 shrink-0 text-[#245B85]" aria-hidden="true" />
              <span>Stop Audio</span>
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4 shrink-0 text-[#245B85]" aria-hidden="true" />
              <span>{isRepeating ? 'Sending...' : 'Repeat.'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleExplainSimply}
          disabled={isSimplifying}
          className="ab-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm disabled:opacity-60"
        >
          <HelpCircle className="h-4 w-4 shrink-0 text-[#0D6E6B]" aria-hidden="true" />
          <span>{isSimplifying ? 'Simplifying...' : 'Explain more simply.'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setPanelError('');
            setShowCorrectionBox((prev) => !prev);
          }}
          className="ab-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm"
        >
          <RotateCcw className="h-4 w-4 shrink-0 text-[#8A5300]" aria-hidden="true" />
          <span>That is not what I meant.</span>
        </button>
      </div>

      {activeRequest.patientFeedback === 'understood' &&
        activeRequest.confirmationMessage && (
          <div
            className="flex flex-col justify-between gap-3 rounded-md border border-[#A8DFD8] bg-[#FFFFFF] p-3.5 sm:flex-row sm:items-center"
            role="status"
            aria-live="polite"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D6E6B]">
                Confirmed With Staff
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#172B3A]">
                {activeRequest.confirmationMessage}
              </p>
            </div>

            {onStartNewRequest && (
              <button
                type="button"
                onClick={onStartNewRequest}
                className="ab-btn-primary inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs"
              >
                <span>New Request</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

      {showCorrectionBox && (
        <form
          onSubmit={handleCorrectionSubmit}
          className="rounded-md border border-[#E6CFA0] bg-[#FEF6E6] p-4"
        >
          <label
            htmlFor="patient-correction-input"
            className="block text-xs font-semibold text-[#172B3A]"
          >
            Tell staff what you meant or need instead
          </label>
          <textarea
            id="patient-correction-input"
            rows={3}
            value={correctionText}
            onChange={(e) => setCorrectionText(e.target.value)}
            placeholder="Type your clarification for hospital staff..."
            className="ab-input mt-2 w-full rounded-md p-3 text-sm"
          />
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCorrectionBox(false)}
              className="ab-btn-secondary min-h-[38px] rounded-md px-3.5 py-1.5 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!correctionText.trim() || isSubmittingClarification}
              className="ab-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-4 py-1.5 text-xs disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSubmittingClarification ? 'Sending...' : 'Send Clarification'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  ) : null;

  return (
    <SplitScreenCommunication
      request={activeRequest}
      role="patient"
      localParticipantName={localParticipantName}
      webRtc={webRtc}
      patientLanguage={patientLanguage}
      onChangePatientLanguage={onChangePatientLanguage}
      patientSpeechControls={speechControls}
      patientLiveSpeech={liveSpeechState}
      patientLiveTranslation={liveTranslationState}
      ttsControls={ttsControls}
      isLoading={isLoading}
      syncError={syncError}
      headerActions={headerActions}
      leftFooter={leftFooter}
      liveTranslationFooter={rightFooter}
      emptyDescription="Click Join Video Call above, speak in Kannada/Hindi/English, or select pictogram cards below to start communicating."
    />
  );
}
