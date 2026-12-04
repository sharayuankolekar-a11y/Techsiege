import { useState } from 'react';
import {
  AlertCircle,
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
  const [isSimplifying, setIsSimplifying] = useState(false);

  if (!activeRequest) {
    return (
      <section
        className="ab-card rounded-2xl p-6 shadow-sm"
        aria-label="Message status and staff response"
      >
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Live Communication Status
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select pictogram cards or write a message above, then tap{' '}
              <span className="font-semibold text-slate-900">Send Request</span>.
              Staff responses will appear here.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-600">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Ready to send
          </span>
        </div>
      </section>
    );
  }

  const hasResponse = Boolean(activeRequest.staffResponse);
  const stage = hasResponse ? 'received' : 'waiting';

  const handleRepeat = () => {
    setSpeechNotice('');
    if (!ttsEnabled) {
      setSpeechNotice(
        'Text-to-speech is currently turned off in Accessibility Settings.'
      );
      return;
    }
    if (!speechSynthesis.isSupported) {
      setSpeechNotice(
        'Text-to-speech is not supported in this browser.'
      );
      return;
    }
    if (speechSynthesis.isSpeaking) {
      speechSynthesis.stop();
    } else {
      speechSynthesis.speak(activeRequest.staffResponse);
    }
  };

  const handleExplainSimply = async () => {
    setIsSimplifying(true);
    await onRequestSimpleExplanation(activeRequest.id);
    setIsSimplifying(false);
  };

  const handleCorrectionSubmit = (event) => {
    event.preventDefault();
    if (!correctionText.trim()) return;
    onSubmitClarification(activeRequest.id, correctionText);
    setCorrectionText('');
    setShowCorrectionBox(false);
  };

  return (
    <section
      className="ab-card rounded-2xl p-5 shadow-sm sm:p-6"
      aria-label="Staff response and status"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Request {activeRequest.id}
          </span>
          <h2 className="mt-0.5 text-lg font-bold text-slate-900">
            Communication Status &amp; Response
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status="sent" />
          <StatusBadge status={stage === 'received' ? 'received' : 'waiting'} />
        </div>
      </div>

      {/* Clear 3-step live progress indicator */}
      <ol
        className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        aria-label="Request progress"
      >
        <li className="flex items-center gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-sm font-semibold text-[#0F294A]">
          <Send className="h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
          <span>1. Request sent</span>
        </li>

        <li
          className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${
            hasResponse
              ? 'border-teal-200 bg-teal-50/60 text-[#0D7A73]'
              : 'border-amber-300 bg-amber-50 text-amber-950'
          }`}
        >
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>2. Waiting for staff response</span>
        </li>

        <li
          className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${
            hasResponse
              ? 'border-teal-300 bg-teal-50 text-[#0D7A73]'
              : 'border-slate-200 bg-slate-50 text-slate-500'
          }`}
        >
          <MessageSquareText className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>3. Response received</span>
        </li>
      </ol>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Your Sent Message ({activeRequest.createdAt})
        </p>
        <p className="mt-1 text-base font-medium text-slate-900">
          {activeRequest.message}
        </p>
      </div>

      {!hasResponse ? (
        <div
          className="mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 sm:flex-row sm:items-center"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="text-base font-bold text-slate-900">
                Waiting for staff response...
              </p>
              <p className="mt-1 text-sm text-slate-700">
                Your request is now visible on the Hospital Staff Dashboard. Open{' '}
                <span className="font-semibold">Staff View</span> from the top bar
                to respond in local demo mode.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div
            className="rounded-2xl border-2 border-[#0D7A73] bg-white p-5 shadow-sm sm:p-6"
            role="region"
            aria-label="Message from hospital staff"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0D7A73]">
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                Staff Response ({activeRequest.respondedAt})
              </span>
              {activeRequest.patientFeedback === 'understood' && (
                <StatusBadge status="understood" />
              )}
            </div>

            <p className="mt-3 text-xl font-semibold leading-relaxed text-slate-900 sm:text-2xl">
              {activeRequest.staffResponse}
            </p>

            {activeRequest.simplifiedExplanation && (
              <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/80 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0F294A]">
                    <Sparkles className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    Simplified Explanation
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    {activeRequest.explanationSource === 'backend-ai'
                      ? 'AI Service'
                      : 'Local plain-language fallback (backend AI not connected)'}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-line text-base font-medium leading-relaxed text-slate-900">
                  {activeRequest.simplifiedExplanation}
                </p>
              </div>
            )}

            {speechNotice && (
              <p className="mt-3 text-sm font-medium text-amber-800" role="status">
                {speechNotice}
              </p>
            )}

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => onConfirmUnderstand(activeRequest.id)}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#0D7A73] px-4 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#0b655f]"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>I Understand</span>
              </button>

              <button
                type="button"
                onClick={handleRepeat}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-semibold text-slate-900 transition-colors hover:bg-slate-50"
              >
                {speechSynthesis.isSpeaking ? (
                  <>
                    <Square className="h-5 w-5 shrink-0 text-[#0F294A]" aria-hidden="true" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-5 w-5 shrink-0 text-[#0F294A]" aria-hidden="true" />
                    <span>Repeat</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleExplainSimply}
                disabled={isSimplifying}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-4 py-3 text-base font-semibold text-[#0F294A] transition-colors hover:bg-sky-100 disabled:opacity-60"
              >
                <HelpCircle className="h-5 w-5 shrink-0 text-[#0284C7]" aria-hidden="true" />
                <span>{isSimplifying ? 'Simplifying...' : 'Explain Simply'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCorrectionBox((prev) => !prev)}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-semibold text-slate-900 transition-colors hover:bg-slate-50"
              >
                <RotateCcw className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                <span>That&apos;s Not What I Meant</span>
              </button>
            </div>
          </div>

          {activeRequest.patientFeedback === 'understood' &&
            activeRequest.confirmationMessage && (
              <div
                className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-emerald-600 bg-emerald-50 p-5 sm:flex-row sm:items-center"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wide text-emerald-900">
                      Confirmed
                    </p>
                    <p className="mt-1 text-lg font-bold text-slate-900">
                      {activeRequest.confirmationMessage}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onStartNewRequest}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#173a66]"
                >
                  <span>New Request</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

          {showCorrectionBox && (
            <form
              onSubmit={handleCorrectionSubmit}
              className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <AlertCircle className="h-4 w-4 text-amber-700" aria-hidden="true" />
                <label htmlFor="patient-correction-input">
                  Tell staff what you meant or need instead
                </label>
              </div>
              <textarea
                id="patient-correction-input"
                rows={3}
                value={correctionText}
                onChange={(e) => setCorrectionText(e.target.value)}
                placeholder="Type your clarification for hospital staff..."
                className="mt-3 w-full rounded-xl border border-slate-300 bg-white p-3.5 text-base text-slate-900 focus:border-[#0F294A] focus:outline-none"
              />
              <div className="mt-3 flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCorrectionBox(false)}
                  className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!correctionText.trim()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#173a66] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send Clarification</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
