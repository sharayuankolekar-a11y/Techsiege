import { Check } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import {
  CommunicationPictogram,
  getPictogramContainerClass,
} from './CommunicationPictogram';

export function PictogramCard({ option, isSelected, onToggle }) {
  const { language, highContrast } = useAccessibility();
  const isUrgent = option.tone === 'urgent';
  const localizedLabel =
    language !== 'en' && option.translations?.[language]
      ? option.translations[language]
      : null;

  const cardSurfaceClass = isSelected
    ? isUrgent
      ? 'border-2 border-[#9E2A22] bg-[#FDF0EF] shadow-sm'
      : 'border-2 border-[#159A96] bg-[#DDF3F0] shadow-sm'
    : 'border border-[#E1E8ED] bg-[#FFFFFF] hover:border-[#245B85]/50 hover:bg-[#F3F6F8]';

  const highContrastRing =
    highContrast && isSelected ? 'border-2 border-[#142B4A]' : '';

  const pictogramBoxClass = getPictogramContainerClass(option.tone, isSelected);

  return (
    <button
      type="button"
      onClick={() => onToggle(option)}
      aria-pressed={isSelected}
      className={`group flex min-h-[164px] w-full flex-col justify-between rounded-xl p-4 text-left transition-colors ${cardSurfaceClass} ${highContrastRing}`}
    >
      {/* Top Row: Large Visual Pictogram + Visible Selection Checkbox */}
      <div className="flex w-full items-start justify-between gap-3">
        <div
          className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border transition-colors ${
            isSelected
              ? isUrgent
                ? 'border-[#E8B8B4]'
                : 'border-[#A8DFD8]'
              : 'border-[#E1E8ED]'
          } ${pictogramBoxClass}`}
        >
          <CommunicationPictogram id={option.id} className="h-14 w-14" />
        </div>

        <div className="flex items-center gap-2">
          {isSelected && (
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                isUrgent
                  ? 'bg-[#FFFFFF] text-[#9E2A22]'
                  : 'bg-[#FFFFFF] text-[#0D6E6B]'
              }`}
            >
              Selected
            </span>
          )}
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
              isSelected
                ? isUrgent
                  ? 'border-[#9E2A22] bg-[#9E2A22] text-[#FFFFFF]'
                  : 'border-[#159A96] bg-[#159A96] text-[#FFFFFF]'
                : 'border-[#CBD6DF] bg-[#FFFFFF] text-transparent group-hover:border-[#245B85]'
            }`}
            aria-hidden="true"
          >
            <Check className="h-4 w-4 stroke-[2.8]" />
          </span>
        </div>
      </div>

      {/* Bottom Row: Primary Label, Optional Translation & Category Subtitle */}
      <div className="mt-3.5 w-full">
        <p className="text-base font-bold leading-snug text-[#172B3A]">
          {option.label}
        </p>
        {localizedLabel && (
          <p className="mt-0.5 text-xs font-semibold text-[#0D6E6B]">
            {localizedLabel}
          </p>
        )}
        <p className="mt-1 text-xs font-medium text-[#637381]">
          {option.category}
        </p>
      </div>
    </button>
  );
}
