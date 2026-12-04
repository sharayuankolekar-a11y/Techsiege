const FIELDS = [
  { key: 'whatToDo', label: 'What to do' },
  { key: 'whereToGo', label: 'Where to go' },
  { key: 'additionalInfo', label: 'Additional information' },
];

export default function ActionCard({ instruction, className = '' }) {
  if (!instruction || typeof instruction !== 'object') return null;
  const visibleFields = FIELDS.filter(({ key }) => typeof instruction[key] === 'string' && instruction[key].trim());

  if (visibleFields.length === 0) return null;

  return (
    <article className={['rounded-2xl border border-slate-300 bg-white p-5 shadow-sm', className].filter(Boolean).join(' ')}>
      <h3 className="text-lg font-bold text-slate-950">Staff instructions</h3>
      <dl className="mt-3 space-y-4">
        {visibleFields.map(({ key, label }) => (
          <div key={key}>
            <dt className="text-sm font-semibold text-slate-600">{label}</dt>
            <dd className="mt-1 whitespace-pre-wrap text-lg leading-relaxed text-slate-900">{instruction[key]}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
