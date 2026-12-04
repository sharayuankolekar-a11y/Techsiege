import { ArrowRight } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export function RequestCard({ request, isSelected, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(request.id)}
      className={`w-full rounded-lg border p-4 text-left transition-colors ${
        isSelected
          ? 'border-[#245B85] border-l-4 border-l-[#159A96] bg-[#FFFFFF] shadow-sm'
          : 'border-[#E1E8ED] bg-[#FFFFFF] hover:bg-[#F3F6F8]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-mono font-semibold text-[#142B4A]">
            {request.id}
          </span>
          <span className="text-[#637381]">&middot;</span>
          <span className="font-medium text-[#516170]">{request.category}</span>
          <span className="rounded bg-[#E8EEF3] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#245B85]">
            {(request.language || 'en').toUpperCase()}
          </span>
          {request.isDemoSample && (
            <span className="rounded bg-[#E8EEF3] px-1.5 py-0.5 text-[10px] font-semibold text-[#516170]">
              Sample
            </span>
          )}
        </div>

        <StatusBadge status={request.status} />
      </div>

      <p className="mt-2 text-sm font-semibold leading-snug text-[#172B3A]">
        {request.translatedForStaff || request.originalMessage || request.message}
      </p>

      {request.language &&
        request.language !== 'en' &&
        (request.requestTranslationStatus === 'unavailable' || !request.translatedForStaff) && (
          <p className="mt-1 text-[11px] font-semibold text-[#8A5300]">
            English translation unavailable
          </p>
        )}

      {(request.patientFeedback === 'understood' ||
        request.repeatRequested ||
        request.patientFeedback === 'clarification_requested') && (
        <p className="mt-1.5 text-[11px] font-semibold text-[#0D6E6B]">
          {request.patientFeedback === 'understood'
            ? 'Visitor: Understood'
            : request.patientFeedback === 'clarification_requested'
              ? 'Visitor: Needs clarification'
              : 'Visitor: Requested repeat'}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between text-xs text-[#637381]">
        <span>{request.createdAt}</span>
        <span className="inline-flex items-center gap-1 font-semibold text-[#245B85]">
          <span>{isSelected ? 'Selected' : 'Inspect'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </button>
  );
}
