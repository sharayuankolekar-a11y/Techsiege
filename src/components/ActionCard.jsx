const FIELDS = [
  { key: 'whatToDo', label: { en: 'What to do', kn: 'ಏನು ಮಾಡಬೇಕು', hi: 'क्या करना है' } },
  { key: 'whereToGo', label: { en: 'Where to go', kn: 'ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು', hi: 'कहाँ जाना है' } },
  { key: 'whatToCarry', label: { en: 'What to carry', kn: 'ಏನು ತೆಗೆದುಕೊಂಡು ಹೋಗಬೇಕು', hi: 'क्या लेकर जाना है' } },
  { key: 'additionalInfo', label: { en: 'Additional information', kn: 'ಹೆಚ್ಚುವರಿ ಮಾಹಿತಿ', hi: 'अतिरिक्त जानकारी' } },
];

const TITLE = { en: 'Staff instructions', kn: 'ಸಿಬ್ಬಂದಿ ಸೂಚನೆಗಳು', hi: 'कर्मचारी के निर्देश' };

export default function ActionCard({ instruction, className = '', language = 'en' }) {
  if (!instruction || typeof instruction !== 'object') return null;
  const visibleFields = FIELDS.filter(({ key }) => typeof instruction[key] === 'string' && instruction[key].trim());

  if (visibleFields.length === 0) return null;

  return (
    <article className={['rounded-2xl border border-slate-300 bg-white p-5 shadow-sm', className].filter(Boolean).join(' ')}>
      <h3 className="text-lg font-bold text-slate-950">{TITLE[language] ?? TITLE.en}</h3>
      <dl className="mt-3 space-y-4">
        {visibleFields.map(({ key, label }) => (
          <div key={key}>
            <dt className="text-sm font-semibold text-slate-600">{label[language] ?? label.en}</dt>
            <dd className="mt-1 whitespace-pre-wrap text-lg leading-relaxed text-slate-900">{instruction[key]}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
