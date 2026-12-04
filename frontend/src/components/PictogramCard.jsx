import {
  Armchair,
  Check,
  ClipboardList,
  GlassWater,
  HeartPulse,
  Languages,
  LifeBuoy,
  MapPin,
  PhoneCall,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';

const ICON_MAP = {
  LifeBuoy,
  GlassWater,
  HeartPulse,
  ClipboardList,
  PhoneCall,
  Languages,
  MapPin,
  Armchair,
};

export function PictogramCard({ option, isSelected, onToggle }) {
  const { language, highContrast } = useAccessibility();
  const Icon = ICON_MAP[option.iconName] || LifeBuoy;
  const isUrgent = option.tone === 'urgent';
  const localizedLabel =
    language !== 'en' && option.translations?.[language]
      ? option.translations[language]
      : null;

  return (
    <button
      type="button"
      onClick={() => onToggle(option)}
      aria-pressed={isSelected}
      className={`group flex min-h-[96px] w-full flex-col justify-between rounded-lg border p-3.5 text-left transition-colors ${
        isSelected
          ? isUrgent
            ? 'border-[#9E2A22] bg-[#FDF0EF]'
            : 'border-[#159A96] bg-[#DDF3F0]'
          : 'border-[#E1E8ED] bg-[#FFFFFF] hover:border-[#CBD6DF] hover:bg-[#F3F6F8]'
      } ${highContrast && isSelected ? 'border-2 border-[#142B4A]' : ''}`}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span
          className={`flex h-7 w-7 items-center justify-center rounded ${
            isUrgent
              ? 'bg-[#FDF0EF] text-[#9E2A22]'
              : isSelected
                ? 'bg-[#FFFFFF] text-[#0D6E6B]'
                : 'bg-[#F3F6F8] text-[#245B85]'
          }`}
          aria-hidden="true"
        >
          <Icon className="h-4 w-4 shrink-0" />
        </span>

        <span
          className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
            isSelected
              ? isUrgent
                ? 'border-[#9E2A22] bg-[#9E2A22] text-[#FFFFFF]'
                : 'border-[#159A96] bg-[#159A96] text-[#FFFFFF]'
              : 'border-[#CBD6DF] bg-[#FFFFFF] text-transparent'
          }`}
          aria-hidden="true"
        >
          <Check className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="mt-2.5 w-full">
        <p className="text-sm font-semibold leading-snug text-[#172B3A]">
          {option.label}
        </p>
        {localizedLabel && (
          <p className="mt-0.5 text-xs font-medium text-[#0D6E6B]">
            {localizedLabel}
          </p>
        )}
        <p className="mt-1 text-[11px] font-medium text-[#637381]">
          {option.category}
        </p>
      </div>
    </button>
  );
}
