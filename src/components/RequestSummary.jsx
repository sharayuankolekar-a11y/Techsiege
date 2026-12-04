import { LANGUAGE_OPTIONS } from '../data/communicationOptions';

const LANGUAGE_NAMES = Object.fromEntries(LANGUAGE_OPTIONS.map(({ code, label }) => [code, label]));

export default function RequestSummary({ message, mode, serviceRequest, language = 'en', onConfirm, disabled = false }) {
  const modeLabel = mode === 'hospital' ? 'Hospital' : mode === 'public_service' ? 'Public Service' : 'Not selected';

  return (
    <section className="w-full max-w-3xl rounded-2xl border-2 border-slate-300 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="request-summary-title">
      <h2 id="request-summary-title" className="text-xl font-bold text-slate-950">Review your request</h2>
      <dl className="mt-4 space-y-4">
        <div>
          <dt className="text-sm font-semibold text-slate-600">Your selected request</dt>
          <dd className="mt-1 whitespace-pre-wrap text-lg font-semibold text-slate-950">{message || 'No message selected'}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-slate-600">Service mode</dt>
          <dd className="mt-1 text-base text-slate-900">{modeLabel}</dd>
        </div>
        {serviceRequest && (
          <div>
            <dt className="text-sm font-semibold text-slate-600">Service request</dt>
            <dd className="mt-1 text-base text-slate-900">{serviceRequest}</dd>
          </div>
        )}
        <div>
          <dt className="text-sm font-semibold text-slate-600">Selected language</dt>
          <dd className="mt-1 text-base text-slate-900">{LANGUAGE_NAMES[language] ?? language}</dd>
        </div>
      </dl>
      <p className="mt-5 text-sm text-slate-700">Check these details before sending.</p>
      <button
        type="button"
        disabled={disabled || !message || !mode || !serviceRequest}
        onClick={onConfirm}
        className="mt-3 min-h-12 rounded-xl bg-teal-800 px-6 py-3 font-bold text-white hover:bg-teal-900 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        Send request
      </button>
    </section>
  );
}
