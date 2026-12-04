import { Cpu, Layers, ShieldAlert } from 'lucide-react';

export function AiPlaceholderCard({
  title,
  modulePath,
  description,
  plannedCapabilities = [],
  safetyNote,
}) {
  return (
    <section
      aria-label={`${title} integration placeholder`}
      className="ab-card rounded-2xl border-dashed border-sky-300 bg-gradient-to-br from-sky-50/70 via-white to-teal-50/50 p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F294A] text-sky-200">
            <Cpu className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold text-[#0F294A]">{title}</h3>
              <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-[#0F294A]">
                Phase 2 Architecture Ready
              </span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {description}
            </p>
          </div>
        </div>
      </div>

      {plannedCapabilities.length > 0 && (
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {plannedCapabilities.map((item) => (
            <div
              key={item}
              className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-xs font-medium text-slate-700"
            >
              <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D7A73]" aria-hidden="true" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2 border-t border-slate-200/80 pt-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <span>
          Service module:{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#0F294A]">
            {modulePath}
          </code>
        </span>
        {safetyNote && (
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
            <span>{safetyNote}</span>
          </span>
        )}
      </div>
    </section>
  );
}
