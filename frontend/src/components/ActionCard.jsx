import { Briefcase, Info, ListChecks, MapPin } from 'lucide-react';

const FIELDS = [
  {
    key: 'whereToGo',
    Icon: MapPin,
    badgeClass: 'bg-sky-100 text-sky-900',
    cardClass: 'border-sky-200 bg-sky-50/70',
    label: { en: 'Where to go', kn: 'ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು', hi: 'कहाँ जाना है' },
  },
  {
    key: 'whatToCarry',
    Icon: Briefcase,
    badgeClass: 'bg-amber-100 text-amber-900',
    cardClass: 'border-amber-200 bg-amber-50/70',
    label: { en: 'What to carry', kn: 'ಏನು ತೆಗೆದುಕೊಂಡು ಹೋಗಬೇಕು', hi: 'क्या लेकर जाना है' },
  },
  {
    key: 'whatToDo',
    Icon: ListChecks,
    badgeClass: 'bg-teal-100 text-teal-900',
    cardClass: 'border-teal-200 bg-teal-50/70',
    label: { en: 'What to do', kn: 'ಏನು ಮಾಡಬೇಕು', hi: 'क्या करना है' },
  },
  {
    key: 'additionalInfo',
    Icon: Info,
    badgeClass: 'bg-slate-200 text-slate-900',
    cardClass: 'border-slate-200 bg-slate-50',
    label: { en: 'Additional information', kn: 'ಹೆಚ್ಚುವರಿ ಮಾಹಿತಿ', hi: 'अतिरिक्त जानकारी' },
  },
];

const TITLE = { en: 'Staff instructions', kn: 'ಸಿಬ್ಬಂದಿ ಸೂಚನೆಗಳು', hi: 'कर्मचारी के निर्देश' };

export default function ActionCard({ instruction, className = '', language = 'en' }) {
  if (!instruction || typeof instruction !== 'object') return null;
  const visibleFields = FIELDS.filter(({ key }) => typeof instruction[key] === 'string' && instruction[key].trim());

  if (visibleFields.length === 0) return null;

  return (
    <article
      className={['rounded-2xl border border-slate-300 bg-white p-5 shadow-sm', className].filter(Boolean).join(' ')}
      aria-label={TITLE[language] ?? TITLE.en}
    >
      <h3 className="text-lg font-bold text-slate-950">{TITLE[language] ?? TITLE.en}</h3>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {visibleFields.map(({ key, Icon, badgeClass, cardClass, label }) => (
          <div
            key={key}
            className={['flex flex-col gap-2.5 rounded-xl border p-4', cardClass, key === 'additionalInfo' ? 'sm:col-span-3' : ''].filter(Boolean).join(' ')}
          >
            <div className="flex items-center gap-2.5">
              <span className={['flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', badgeClass].join(' ')} aria-hidden="true">
                <Icon className="h-5 w-5" />
              </span>
              <h4 className="text-sm font-bold uppercase tracking-wide text-slate-800">
                {label[language] ?? label.en}
              </h4>
            </div>
            <p className="whitespace-pre-wrap text-lg font-medium leading-relaxed text-slate-950">
              {instruction[key]}
            </p>
          </div>
        ))}
      </div>
    </article>
  );
}
