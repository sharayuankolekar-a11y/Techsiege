import { ArrowRight, Clock, Mic, Tag } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export function RequestCard({ request, isSelected, onOpen }) {
  return (
    <article
      className={`ab-card rounded-2xl p-5 transition-all ${
        isSelected
          ? 'border-[#0F294A] ring-2 ring-[#0F294A]/20 shadow-sm'
          : 'hover:border-slate-300 shadow-xs'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold tracking-wide text-[#0F294A]">
            {request.id}
          </span>
          {request.isDemoSample && (
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              Demo Sample
            </span>
          )}
        </div>

        <StatusBadge status={request.status} />
      </div>

      <p className="mt-3 text-base font-semibold leading-snug text-slate-900">
        {request.message}
      </p>
      {request.voiceRecording && (
        <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-800">
          <Mic className="h-4 w-4" aria-hidden="true" />
          Voice recording attached
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 text-[#0D7A73]" aria-hidden="true" />
            {request.category}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {request.createdAt}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpen(request.id)}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
            isSelected
              ? 'bg-[#0F294A] text-white'
              : 'border border-slate-300 bg-white text-[#0F294A] hover:bg-slate-50'
          }`}
        >
          <span>{isSelected ? 'Selected' : 'Open Request'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
