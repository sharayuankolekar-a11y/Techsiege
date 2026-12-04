import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  MessageSquareText,
  Send,
  Sparkles,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import ActionCard from './ActionCard';
import ConfirmationPanel from './ConfirmationPanel';

const COPY = {
  en: {
    liveStatus: 'Live Communication Status', selectCards: 'Select pictogram cards or write a message above, then tap', sendRequest: 'Send Request', staffHere: 'Staff responses will appear here.', ready: 'Ready to send',
    statusResponse: 'Communication Status & Response', progress: 'Request progress', sent: '1. Request sent', waitingStep: '2. Waiting for staff response', receivedStep: '3. Response received', sentMessage: 'Your Sent Message', waiting: 'Waiting for staff response...', clarification: 'Clarification sent', updatedInstructions: 'Waiting for updated staff instructions.', visible: 'Your request is now visible on the Hospital Staff Dashboard. Open', staffView: 'Staff View', topBar: 'from the top bar to respond in local demo mode.', staffResponse: 'Staff Response', staffRegion: 'Message from hospital staff', simplified: 'Simplified Explanation', ai: 'AI Service', fallback: 'Local plain-language fallback (backend AI not connected)', ttsOff: 'Text-to-speech is currently turned off in Accessibility Settings.', ttsUnsupported: 'Text-to-speech is not supported in this browser.', preparing: 'Preparing a simpler explanation…', confirmed: 'Confirmed', newRequest: 'New Request', correctionLabel: 'Tell staff what you meant or need instead', correctionPlaceholder: 'Type your clarification for hospital staff...', cancel: 'Cancel', sendClarification: 'Send Clarification', ariaStatus: 'Message status and staff response', ariaStaff: 'Staff response and status',
  },
  kn: {
    liveStatus: 'ನೇರ ಸಂವಹನ ಸ್ಥಿತಿ', selectCards: 'ಚಿತ್ರ ಕಾರ್ಡ್ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಮೇಲಿನ ಸಂದೇಶವನ್ನು ಬರೆದು', sendRequest: 'ವಿನಂತಿ ಕಳುಹಿಸಿ', staffHere: 'ಸಿಬ್ಬಂದಿಯ ಉತ್ತರಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.', ready: 'ಕಳುಹಿಸಲು ಸಿದ್ಧ',
    statusResponse: 'ಸಂವಹನ ಸ್ಥಿತಿ ಮತ್ತು ಉತ್ತರ', progress: 'ವಿನಂತಿಯ ಪ್ರಗತಿ', sent: '1. ವಿನಂತಿ ಕಳುಹಿಸಲಾಗಿದೆ', waitingStep: '2. ಸಿಬ್ಬಂದಿಯ ಉತ್ತರಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ', receivedStep: '3. ಉತ್ತರ ಬಂದಿದೆ', sentMessage: 'ನೀವು ಕಳುಹಿಸಿದ ಸಂದೇಶ', waiting: 'ಸಿಬ್ಬಂದಿಯ ಉತ್ತರಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ...', clarification: 'ಸ್ಪಷ್ಟೀಕರಣ ಕಳುಹಿಸಲಾಗಿದೆ', updatedInstructions: 'ನವೀಕರಿಸಿದ ಸಿಬ್ಬಂದಿ ಸೂಚನೆಗಳಿಗಾಗಿ ಕಾಯುತ್ತಿದೆ.', visible: 'ನಿಮ್ಮ ವಿನಂತಿ ಆಸ್ಪತ್ರೆ ಸಿಬ್ಬಂದಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ. ಸ್ಥಳೀಯ ಡೆಮೊದಲ್ಲಿ ಉತ್ತರಿಸಲು ಮೇಲಿನ', staffView: 'ಸಿಬ್ಬಂದಿ ವೀಕ್ಷಣೆ', topBar: 'ಆಯ್ಕೆಮಾಡಿ.', staffResponse: 'ಸಿಬ್ಬಂದಿಯ ಉತ್ತರ', staffRegion: 'ಆಸ್ಪತ್ರೆ ಸಿಬ್ಬಂದಿಯಿಂದ ಸಂದೇಶ', simplified: 'ಸರಳೀಕೃತ ವಿವರಣೆ', ai: 'AI ಸೇವೆ', fallback: 'ಸ್ಥಳೀಯ ಸರಳ ಭಾಷೆಯ ವಿವರಣೆ (backend AI ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ)', ttsOff: 'ಪ್ರವೇಶಸಾಧ್ಯತೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಪಠ್ಯದಿಂದ ಧ್ವನಿ ವೈಶಿಷ್ಟ್ಯ ಆಫ್ ಆಗಿದೆ.', ttsUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಪಠ್ಯದಿಂದ ಧ್ವನಿ ವೈಶಿಷ್ಟ್ಯ ಬೆಂಬಲಿತವಲ್ಲ.', preparing: 'ಸರಳ ವಿವರಣೆ ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ…', confirmed: 'ದೃಢೀಕರಿಸಲಾಗಿದೆ', newRequest: 'ಹೊಸ ವಿನಂತಿ', correctionLabel: 'ನೀವು ಏನು ಹೇಳಲು ಅಥವಾ ಕೇಳಲು ಬಯಸಿದ್ದೀರಿ ಎಂದು ಸಿಬ್ಬಂದಿಗೆ ತಿಳಿಸಿ', correctionPlaceholder: 'ಆಸ್ಪತ್ರೆ ಸಿಬ್ಬಂದಿಗೆ ಸ್ಪಷ್ಟೀಕರಣವನ್ನು ಬರೆಯಿರಿ...', cancel: 'ರದ್ದುಮಾಡಿ', sendClarification: 'ಸ್ಪಷ್ಟೀಕರಣ ಕಳುಹಿಸಿ', ariaStatus: 'ಸಂದೇಶದ ಸ್ಥಿತಿ ಮತ್ತು ಸಿಬ್ಬಂದಿಯ ಉತ್ತರ', ariaStaff: 'ಸಿಬ್ಬಂದಿಯ ಉತ್ತರ ಮತ್ತು ಸ್ಥಿತಿ',
  },
  hi: {
    liveStatus: 'लाइव संचार स्थिति', selectCards: 'चित्र कार्ड चुनें या ऊपर संदेश लिखें, फिर दबाएँ', sendRequest: 'अनुरोध भेजें', staffHere: 'कर्मचारियों के जवाब यहाँ दिखाई देंगे।', ready: 'भेजने के लिए तैयार',
    statusResponse: 'संचार स्थिति और जवाब', progress: 'अनुरोध की प्रगति', sent: '1. अनुरोध भेजा गया', waitingStep: '2. कर्मचारी के जवाब की प्रतीक्षा', receivedStep: '3. जवाब मिला', sentMessage: 'आपका भेजा संदेश', waiting: 'कर्मचारी के जवाब की प्रतीक्षा...', clarification: 'स्पष्टीकरण भेजा गया', updatedInstructions: 'अपडेट किए गए निर्देशों की प्रतीक्षा है।', visible: 'आपका अनुरोध अस्पताल कर्मचारी डैशबोर्ड पर दिख रहा है। स्थानीय डेमो में जवाब देने के लिए ऊपर', staffView: 'कर्मचारी दृश्य', topBar: 'चुनें।', staffResponse: 'कर्मचारी का जवाब', staffRegion: 'अस्पताल कर्मचारी का संदेश', simplified: 'सरल व्याख्या', ai: 'AI सेवा', fallback: 'स्थानीय सरल भाषा विकल्प (backend AI जुड़ा नहीं है)', ttsOff: 'Accessibility Settings में टेक्स्ट-टू-स्पीच बंद है।', ttsUnsupported: 'इस ब्राउज़र में टेक्स्ट-टू-स्पीच समर्थित नहीं है।', preparing: 'सरल जवाब तैयार हो रहा है…', confirmed: 'पुष्टि की गई', newRequest: 'नया अनुरोध', correctionLabel: 'कर्मचारी को बताएँ कि आपका मतलब क्या था या आपको क्या चाहिए', correctionPlaceholder: 'अस्पताल कर्मचारी के लिए स्पष्टीकरण लिखें...', cancel: 'रद्द करें', sendClarification: 'स्पष्टीकरण भेजें', ariaStatus: 'संदेश की स्थिति और कर्मचारी का जवाब', ariaStaff: 'कर्मचारी का जवाब और स्थिति',
  },
};

export function ResponsePanel({
  activeRequest,
  speechSynthesis,
  ttsEnabled,
  onConfirmUnderstand,
  onRequestSimpleExplanation,
  onSubmitClarification,
  onStartNewRequest,
  language = 'en',
}) {
  const [showCorrectionBox, setShowCorrectionBox] = useState(false);
  const [correctionText, setCorrectionText] = useState('');
  const [speechNotice, setSpeechNotice] = useState('');
  const [isSimplifying, setIsSimplifying] = useState(false);
  const copy = COPY[language] || COPY.en;

  if (!activeRequest) {
    return (
      <section
        className="ab-card rounded-2xl p-6 shadow-sm"
        aria-label={copy.ariaStatus}
      >
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {copy.liveStatus}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {copy.selectCards}{' '}
              <span className="font-semibold text-slate-900">{copy.sendRequest}</span>. {copy.staffHere}
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-600">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.ready}
          </span>
        </div>
      </section>
    );
  }

  const hasResponse = Boolean(activeRequest.staffResponse) && activeRequest.status === 'responded';
  const stage = hasResponse ? 'received' : 'waiting';

  const handleRepeat = () => {
    setSpeechNotice('');
    if (!ttsEnabled) {
      setSpeechNotice(
        copy.ttsOff
      );
      return;
    }
    if (!speechSynthesis.isSupported) {
      setSpeechNotice(
        copy.ttsUnsupported
      );
      return;
    }
    if (speechSynthesis.isSpeaking) {
      speechSynthesis.stop();
    } else {
      const instructions = activeRequest.staffInstructions || {};
      const parts = [
        activeRequest.staffResponse,
        instructions.whereToGo,
        instructions.whatToCarry,
        instructions.whatToDo,
      ].filter((text) => typeof text === 'string' && text.trim());
      speechSynthesis.speak(parts.join('. '));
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
      aria-label={copy.ariaStaff}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Request {activeRequest.id}
          </span>
          <h2 className="mt-0.5 text-lg font-bold text-slate-900">
            {copy.statusResponse}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status="sent" language={language} />
          <StatusBadge status={stage === 'received' ? 'received' : 'waiting'} language={language} />
        </div>
      </div>

      {/* Clear 3-step live progress indicator */}
      <ol
        className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        aria-label={copy.progress}
      >
        <li className="flex items-center gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-sm font-semibold text-[#0F294A]">
          <Send className="h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
          <span>{copy.sent}</span>
        </li>

        <li
          className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${
            hasResponse
              ? 'border-teal-200 bg-teal-50/60 text-[#0D7A73]'
              : 'border-amber-300 bg-amber-50 text-amber-950'
          }`}
        >
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{copy.waitingStep}</span>
        </li>

        <li
          className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${
            hasResponse
              ? 'border-teal-300 bg-teal-50 text-[#0D7A73]'
              : 'border-slate-200 bg-slate-50 text-slate-500'
          }`}
        >
          <MessageSquareText className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{copy.receivedStep}</span>
        </li>
      </ol>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {copy.sentMessage} ({activeRequest.createdAt})
        </p>
        <p className="mt-1 text-base font-medium text-slate-900">
          {activeRequest.message}
        </p>
        {activeRequest.voiceRecording && (
          <div className="mt-3">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Your voice recording
            </p>
            <audio
              controls
              preload="metadata"
              src={activeRequest.voiceRecording}
              aria-label="Your recorded voice message"
              className="mt-2 w-full"
            />
          </div>
        )}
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
                {copy.waiting}
              </p>
              <p className="mt-1 text-sm text-slate-700">
                {activeRequest.clarificationNote
                  ? `${copy.clarification} ("${activeRequest.clarificationNote}"). ${copy.updatedInstructions}`
                  : <>{copy.visible}{' '}</>}
                {!activeRequest.clarificationNote && (
                  <>
                    <span className="font-semibold">{copy.staffView}</span> {copy.topBar}
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div
            className="rounded-2xl border-2 border-[#0D7A73] bg-white p-5 shadow-sm sm:p-6"
            role="region"
            aria-label={copy.staffRegion}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0D7A73]">
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                {copy.staffResponse} ({activeRequest.respondedAt})
              </span>
              {activeRequest.patientFeedback === 'understood' && (
                    <StatusBadge status="understood" language={language} />
              )}
            </div>

            <p className="mt-3 text-xl font-semibold leading-relaxed text-slate-900 sm:text-2xl">
              {activeRequest.staffResponse}
            </p>

            <ActionCard instruction={activeRequest.staffInstructions} className="mt-4" language={language} />

            {activeRequest.simplifiedExplanation && (
              <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/80 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0F294A]">
                    <Sparkles className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    {copy.simplified}
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    {activeRequest.explanationSource === 'backend-ai'
                      ? copy.ai
                      : copy.fallback}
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

            <div className="mt-6">
              <ConfirmationPanel
                language={language}
                activeStatus={showCorrectionBox ? 'needs_clarification' : activeRequest.patientFeedback}
                onAction={({ status }) => {
                  if (status === 'understood') {
                    setShowCorrectionBox(false);
                    onConfirmUnderstand(activeRequest.id);
                  }
                  if (status === 'repeat_requested') {
                    setShowCorrectionBox(false);
                    handleRepeat();
                  }
                  if (status === 'needs_rephrasing') {
                    setShowCorrectionBox(false);
                    handleExplainSimply();
                  }
                  if (status === 'needs_clarification') setShowCorrectionBox(true);
                }}
              />
              {isSimplifying && <p className="mt-2 text-sm text-slate-600" role="status">{copy.preparing}</p>}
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
                      {copy.confirmed}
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
                  <span>{copy.newRequest}</span>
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
                  {copy.correctionLabel}
                </label>
              </div>
              <textarea
                id="patient-correction-input"
                rows={3}
                value={correctionText}
                onChange={(e) => setCorrectionText(e.target.value)}
                placeholder={copy.correctionPlaceholder}
                className="mt-3 w-full rounded-xl border border-slate-300 bg-white p-3.5 text-base text-slate-900 focus:border-[#0F294A] focus:outline-none"
              />
              <div className="mt-3 flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCorrectionBox(false)}
                  className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {copy.cancel}
                </button>
                <button
                  type="submit"
                  disabled={!correctionText.trim()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#173a66] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.sendClarification}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
