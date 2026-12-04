import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export function ResponsePanel({
  activeRequest,
  speechSynthesis,
  ttsEnabled,
  onConfirmUnderstand,
  onRequestSimpleExplanation,
  onSubmitClarification,
  onStartNewRequest,
}) {
  const [showCorrectionBox, setShowCorrectionBox] = useState(false);
  const [correctionText, setCorrectionText] = useState('');
  const [speechNotice, setSpeechNotice] = useState('');
  const [panelError, setPanelError] = useState('');
  const [isSimplifying, setIsSimplifying] = useState(false);

  if (!activeRequest) {
    return (
      <section
        className="ab-card overflow-hidden rounded-lg"
        aria-label="Message status and staff response"
      >
        <div className="border-b border-[#E1E8ED] bg-[#142B4A] px-5 py-3.5 text-[#FFFFFF]">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#DDF3F0]">
            Live Communication Status
          </h2>
        </div>
        <div className="p-6">
          <p className="text-sm leading-relaxed text-[#516170]">
            Select pictogram cards or write a message, then choose{' '}
            <span className="font-semibold text-[#172B3A]">Send Request</span>.
            Staff responses and confirmation tools will appear here.
          </p>
        </div>
      </section>
    );
  }

  const hasResponse = Boolean(activeRequest.staffResponse);
  const stage = hasResponse ? 'received' : 'waiting';

  const handleRepeat = () => {
    setSpeechNotice('');
    if (!ttsEnabled) {
      setSpeechNotice('Text-to-speech is turned off in Accessibility Settings.');
      return;
    }
    if (!speechSynthesis.isSupported) {
      setSpeechNotice('Text-to-speech is not supported in this browser.');
      return;
    }
    if (speechSynthesis.isSpeaking) {
      speechSynthesis.stop();
    } else {
      speechSynthesis.speak(activeRequest.staffResponse);
    }
  };

  const handleExplainSimply = async () => {
    setPanelError('');
    setIsSimplifying(true);
    try {
      await onRequestSimpleExplanation(activeRequest.id);
    } catch (err) {
      setPanelError(err?.message || 'Plain-language simplification failed.');
    } finally {
      setIsSimplifying(false);
    }
  };

  const handleCorrectionSubmit = async (event) => {
    event.preventDefault();
    if (!correctionText.trim()) return;
    setPanelError('');
    try {
      await onSubmitClarification(activeRequest.id, correctionText);
      setCorrectionText('');
      setShowCorrectionBox(false);
    } catch (err) {
      setPanelError(err?.message || 'Unable to submit clarification.');
    }
  };

  return (
    <section
      className="ab-card overflow-hidden rounded-lg"
      aria-label="Staff response and status"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#284973] bg-[#142B4A] px-5 py-3.5 text-[#FFFFFF]">
        <div>
          <span className="font-mono text-xs font-semibold text-[#9AB0C7]">
            {activeRequest.id}
          </span>
          <h2 className="text-base font-semibold text-[#FFFFFF]">
            Communication Status
          </h2>
        </div>

        <StatusBadge status={stage === 'received' ? 'received' : 'waiting'} />
      </div>

      <div className="p-5 sm:p-6">
        {/* Compact Step Progress */}
        <ol
          className="flex flex-wrap items-center gap-3 text-xs font-semibold"
          aria-label="Request progress"
        >
          <li className="inline-flex items-center gap-1.5 text-[#0D6E6B]">
            <Send className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
            <span>1. Sent</span>
          </li>
          <span className="text-[#637381]" aria-hidden="true">/</span>
          <li
            className={`inline-flex items-center gap-1.5 ${
              hasResponse ? 'text-[#0D6E6B]' : 'text-[#8A5300]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>2. Waiting</span>
          </li>
          <span className="text-[#637381]" aria-hidden="true">/</span>
          <li
            className={`inline-flex items-center gap-1.5 ${
              hasResponse ? 'text-[#0D6E6B]' : 'text-[#637381]'
            }`}
          >
            <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>3. Response</span>
          </li>
        </ol>

        <div className="mt-4 border-l-2 border-[#245B85] pl-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#637381]">
            Your Message ({activeRequest.createdAt})
          </p>
          <p className="mt-0.5 text-sm font-medium text-[#172B3A]">
            {activeRequest.message}
          </p>
        </div>

        {!hasResponse ? (
          <div
            className="mt-5 rounded-md border border-[#E6CFA0] bg-[#FEF6E6] p-4"
            role="status"
            aria-live="polite"
          >
            <p className="text-sm font-semibold text-[#8A5300]">
              Waiting for staff response...
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#516170]">
              Your request has been saved and is visible to authorised hospital staff.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div
              className="rounded-md border border-[#A8DFD8] bg-[#DDF3F0] p-4 sm:p-5"
              role="region"
              aria-label="Message from hospital staff"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6B]">
                  Staff Response ({activeRequest.respondedAt})
                </span>
                {activeRequest.patientFeedback === 'understood' && (
                  <StatusBadge status="understood" />
                )}
              </div>

              <p className="mt-2.5 text-lg font-semibold leading-relaxed text-[#172B3A]">
                {activeRequest.staffResponse}
              </p>

              {activeRequest.simplifiedExplanation && (
                <div className="mt-4 rounded-md border border-[#E1E8ED] bg-[#FFFFFF] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#0D6E6B]">
                      <Sparkles className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
                      Plain-Language Steps
                    </span>
                    <span className="text-[11px] font-medium text-[#637381]">
                      {activeRequest.explanationSource === 'backend-ai'
                        ? 'AI Service'
                        : 'Local fallback'}
                    </span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#172B3A]">
                    {activeRequest.simplifiedExplanation}
                  </p>
                </div>
              )}

              {speechNotice && (
                <p className="mt-3 text-xs font-medium text-[#8A5300]" role="status">
                  {speechNotice}
                </p>
              )}

              {panelError && (
                <p
                  className="mt-3 rounded border border-[#E8B8B4] bg-[#FDF0EF] px-3 py-2 text-xs font-semibold text-[#9E2A22]"
                  role="alert"
                >
                  {panelError}
                </p>
              )}

              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={async () => {
                    setPanelError('');
                    try {
                      await onConfirmUnderstand(activeRequest.id);
                    } catch (err) {
                      setPanelError(err?.message || 'Unable to confirm understanding.');
                    }
                  }}
                  className="ab-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>I Understand</span>
                </button>

                <button
                  type="button"
                  onClick={handleRepeat}
                  className="ab-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm"
                >
                  {speechSynthesis.isSpeaking ? (
                    <>
                      <Square className="h-4 w-4 shrink-0 text-[#245B85]" aria-hidden="true" />
                      <span>Stop Audio</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 shrink-0 text-[#245B85]" aria-hidden="true" />
                      <span>Repeat</span>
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
                  <span>{isSimplifying ? 'Simplifying...' : 'Explain Simply'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCorrectionBox((prev) => !prev)}
                  className="ab-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm"
                >
                  <RotateCcw className="h-4 w-4 shrink-0 text-[#8A5300]" aria-hidden="true" />
                  <span>Clarify Request</span>
                </button>
              </div>
            </div>

            {activeRequest.patientFeedback === 'understood' &&
              activeRequest.confirmationMessage && (
                <div
                  className="flex flex-col justify-between gap-3 rounded-md border border-[#A8DFD8] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center"
                  role="status"
                  aria-live="polite"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6B]">
                      Confirmed
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#172B3A]">
                      {activeRequest.confirmationMessage}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onStartNewRequest}
                    className="ab-btn-primary inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md px-3.5 py-2 text-xs"
                  >
                    <span>New Request</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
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
                    disabled={!correctionText.trim()}
                    className="ab-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-4 py-1.5 text-xs disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Send Clarification</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
