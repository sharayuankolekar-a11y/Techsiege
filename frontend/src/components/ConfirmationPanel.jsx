import { Check, CircleHelp, MessageSquareText, RefreshCw } from 'lucide-react';

const ACTIONS = [
  { id: 'understood', status: 'understood', label: { en: 'I understand', kn: 'ನನಗೆ ಅರ್ಥವಾಯಿತು', hi: 'मैं समझ गया/गई' }, Icon: Check },
  { id: 'repeat_requested', status: 'repeat_requested', label: { en: 'Please repeat', kn: 'ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ', hi: 'कृपया दोहराएँ' }, Icon: RefreshCw },
  { id: 'needs_rephrasing', status: 'needs_rephrasing', label: { en: 'Explain differently', kn: 'ಬೇರೆ ರೀತಿಯಲ್ಲಿ ವಿವರಿಸಿ', hi: 'कृपया अलग तरह से समझाएँ' }, Icon: MessageSquareText },
  { id: 'needs_clarification', status: 'needs_clarification', label: { en: "That's not what I meant", kn: 'ನನ್ನ ಅರ್ಥ ಅದಲ್ಲ', hi: 'मेरा मतलब यह नहीं था' }, Icon: CircleHelp },
];
const COPY = {
  en: { title: 'Did you understand?', prompt: 'Choose the response that fits best.' },
  kn: { title: 'ನಿಮಗೆ ಅರ್ಥವಾಯಿತೇ?', prompt: 'ನಿಮಗೆ ಸೂಕ್ತವಾದ ಉತ್ತರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.' },
  hi: { title: 'क्या आपको समझ आया?', prompt: 'जो उत्तर सही लगे उसे चुनें।' },
};

export default function ConfirmationPanel({ language = 'en', activeStatus = null, onAction }) {
  const copy = COPY[language] ?? COPY.en;
  function chooseAction(action) {
    onAction?.({ status: action.status, message: action.label[language] ?? action.label.en, language });
  }

  return (
    <section className="w-full max-w-4xl space-y-3" aria-labelledby="confirmation-title">
      <div>
        <h2 id="confirmation-title" className="text-xl font-bold text-slate-950">{copy.title}</h2>
        <p className="mt-1 text-slate-700">{copy.prompt}</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ACTIONS.map(({ id, status, label, Icon }) => {
          const isActive = activeStatus === status;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isActive}
              onClick={() => chooseAction({ status, label })}
              className={[
                'flex min-h-16 items-center gap-3 rounded-xl border-2 p-4 text-left text-lg font-semibold text-slate-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal-700',
                isActive ? 'border-teal-800 bg-teal-50 ring-2 ring-teal-700' : 'border-slate-300 bg-white hover:border-teal-700 hover:bg-teal-50',
              ].join(' ')}
            >
              <Icon aria-hidden="true" className="h-7 w-7 shrink-0 text-teal-800" />
              <span>{label[language] ?? label.en}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
