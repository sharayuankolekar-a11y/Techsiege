import { useState } from 'react';
import { Compass, EarOff, GlassWater, HandHelping, HeartPulse, Languages, LifeBuoy, RotateCcw } from 'lucide-react';
import { COMMUNICATION_OPTIONS, LANGUAGE_OPTIONS } from '../data/communicationOptions';

const ICONS = { LifeBuoy, HeartPulse, GlassWater, RotateCcw, EarOff, Compass, Languages, HandHelping };
const COPY = {
  en: { title: 'How can we help?', prompt: 'Choose one message.', language: 'Language', message: 'Your message', empty: 'Select a message above.', confirm: 'Use this message' },
  kn: { title: 'ನಾವು ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?', prompt: 'ಒಂದು ಸಂದೇಶ ಆಯ್ಕೆಮಾಡಿ.', language: 'ಭಾಷೆ', message: 'ನಿಮ್ಮ ಸಂದೇಶ', empty: 'ಮೇಲಿನಿಂದ ಸಂದೇಶ ಆಯ್ಕೆಮಾಡಿ.', confirm: 'ಈ ಸಂದೇಶ ಬಳಸಿ' },
  hi: { title: 'हम कैसे मदद कर सकते हैं?', prompt: 'एक संदेश चुनें।', language: 'भाषा', message: 'आपका संदेश', empty: 'ऊपर से एक संदेश चुनें।', confirm: 'इस संदेश का उपयोग करें' },
};
const REQUIRED_IDS = new Set([
  'help', 'pain', 'water', 'repeat', 'cannot-hear', 'directions', 'interpreter', 'assistance',
  'need-help', 'in-pain', 'need-water', 'please-repeat', 'need-assistance', 'need-directions', 'need-interpreter',
]);
function getMessage(option, language) {
  return option?.messages?.[language] ?? option?.messages?.en ?? '';
}

export default function PictogramBoard({ language: controlledLanguage, selectedId, onLanguageChange, onSelectionChange, onConfirm }) {
  const [internalLanguage, setInternalLanguage] = useState('en');
  const [internalSelected, setInternalSelected] = useState(null);
  const selected = selectedId === undefined
    ? internalSelected
    : COMMUNICATION_OPTIONS.find((option) => option.id === selectedId) ?? null;
  const language = controlledLanguage ?? internalLanguage;
  const copy = COPY[language] ?? COPY.en;
  const selectedMessage = getMessage(selected, language);

  function changeLanguage(event) {
    const nextLanguage = event.target.value;
    if (controlledLanguage == null) setInternalLanguage(nextLanguage);
    onLanguageChange?.(nextLanguage);
    if (selected) onSelectionChange?.({ ...selected, message: getMessage(selected, nextLanguage), language: nextLanguage });
  }

  function chooseOption(option) {
    if (selectedId === undefined) setInternalSelected(option);
    onSelectionChange?.({ ...option, message: getMessage(option, language), language });
  }

  function confirmSelection() {
    if (selected) onConfirm?.({ ...selected, message: selectedMessage, language });
  }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-5" aria-labelledby="pictogram-title">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="pictogram-title" className="text-2xl font-bold text-slate-900">{copy.title}</h2>
          <p className="mt-1 text-base text-slate-700">{copy.prompt}</p>
        </div>
        <label className="grid gap-1 text-sm font-semibold text-slate-800">
          {copy.language}
          <select
            className="min-h-12 rounded-lg border-2 border-slate-500 bg-white px-3 text-base focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal-700"
            value={language}
            onChange={changeLanguage}
          >
            {LANGUAGE_OPTIONS.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
          </select>
        </label>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {COMMUNICATION_OPTIONS.filter((option) => REQUIRED_IDS.has(option.id)).map((option) => {
          const Icon = ICONS[option.iconName] ?? LifeBuoy;
          const isSelected = selected?.id === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => chooseOption(option)}
              className={[
                'flex min-h-40 flex-col items-start justify-between rounded-2xl border-2 p-4 text-left shadow-sm transition',
                'focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal-700',
                isSelected ? 'border-teal-800 bg-teal-50 ring-2 ring-teal-700' : 'border-slate-300 bg-white hover:border-teal-700 hover:bg-slate-50',
              ].join(' ')}
            >
              <Icon aria-hidden="true" className="h-10 w-10 text-teal-800" strokeWidth={2.25} />
              <span className="mt-3 text-lg font-bold leading-snug text-slate-950">{option.labels[language] ?? option.labels.en}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-300 bg-slate-50 p-4 sm:p-5" aria-live="polite">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">{copy.message}</h3>
        <p className="mt-2 min-h-8 text-xl font-semibold text-slate-950">{selectedMessage || copy.empty}</p>
        <button
          type="button"
          onClick={confirmSelection}
          disabled={!selected}
          className="mt-4 min-h-12 rounded-xl bg-teal-800 px-6 py-3 text-base font-bold text-white hover:bg-teal-900 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {copy.confirm}
        </button>
      </div>
    </section>
  );
}
