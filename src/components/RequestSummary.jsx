import { LANGUAGE_OPTIONS } from '../data/communicationOptions';

const LANGUAGE_NAMES = Object.fromEntries(LANGUAGE_OPTIONS.map(({ code, label }) => [code, label]));
const COPY = {
  en: { title: 'Review your request', request: 'Your selected request', mode: 'Service mode', service: 'Service request', language: 'Selected language', note: 'Check these details before sending.', send: 'Send request', none: 'No message selected', hospital: 'Hospital', publicService: 'Public Service', missing: 'Not selected' },
  kn: { title: 'ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ', request: 'ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ವಿನಂತಿ', mode: 'ಸೇವೆಯ ಪ್ರಕಾರ', service: 'ಸೇವೆಯ ವಿನಂತಿ', language: 'ಆಯ್ಕೆ ಮಾಡಿದ ಭಾಷೆ', note: 'ಕಳುಹಿಸುವ ಮೊದಲು ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.', send: 'ವಿನಂತಿ ಕಳುಹಿಸಿ', none: 'ಯಾವುದೇ ಸಂದೇಶ ಆಯ್ಕೆ ಮಾಡಿಲ್ಲ', hospital: 'ಆಸ್ಪತ್ರೆ', publicService: 'ಸಾರ್ವಜನಿಕ ಸೇವೆ', missing: 'ಆಯ್ಕೆ ಮಾಡಿಲ್ಲ' },
  hi: { title: 'अपने अनुरोध की जाँच करें', request: 'आपका चुना हुआ अनुरोध', mode: 'सेवा का प्रकार', service: 'सेवा अनुरोध', language: 'चुनी हुई भाषा', note: 'भेजने से पहले विवरण जाँचें।', send: 'अनुरोध भेजें', none: 'कोई संदेश नहीं चुना गया', hospital: 'अस्पताल', publicService: 'सार्वजनिक सेवा', missing: 'चयन नहीं किया गया' },
};

export default function RequestSummary({ message, mode, serviceRequest, language = 'en', onConfirm, disabled = false }) {
  const copy = COPY[language] ?? COPY.en;
  const modeLabel = mode === 'hospital' ? copy.hospital : mode === 'public_service' ? copy.publicService : copy.missing;

  return (
    <section className="w-full max-w-3xl rounded-2xl border-2 border-slate-300 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="request-summary-title">
      <h2 id="request-summary-title" className="text-xl font-bold text-slate-950">{copy.title}</h2>
      <dl className="mt-4 space-y-4">
        <div>
          <dt className="text-sm font-semibold text-slate-600">{copy.request}</dt>
          <dd className="mt-1 whitespace-pre-wrap text-lg font-semibold text-slate-950">{message || copy.none}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-slate-600">{copy.mode}</dt>
          <dd className="mt-1 text-base text-slate-900">{modeLabel}</dd>
        </div>
        {serviceRequest && (
          <div>
          <dt className="text-sm font-semibold text-slate-600">{copy.service}</dt>
            <dd className="mt-1 text-base text-slate-900">{serviceRequest}</dd>
          </div>
        )}
        <div>
          <dt className="text-sm font-semibold text-slate-600">{copy.language}</dt>
          <dd className="mt-1 text-base text-slate-900">{LANGUAGE_NAMES[language] ?? language}</dd>
        </div>
      </dl>
      <p className="mt-5 text-sm text-slate-700">{copy.note}</p>
      <button
        type="button"
        disabled={disabled || !message || !mode || !serviceRequest}
        onClick={onConfirm}
        className="mt-3 min-h-12 rounded-xl bg-teal-800 px-6 py-3 font-bold text-white hover:bg-teal-900 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {copy.send}
      </button>
    </section>
  );
}
