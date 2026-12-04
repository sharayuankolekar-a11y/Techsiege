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

const TONE_CLASSES = {
  navy: {
    idleIconBg: 'bg-slate-100 text-[#0F294A]',
    selectedBorder: 'border-[#0F294A] bg-sky-50/70 ring-2 ring-[#0F294A]/20',
    selectedIconBg: 'bg-[#0F294A] text-white',
  },
  teal: {
    idleIconBg: 'bg-teal-50 text-[#0D7A73]',
    selectedBorder: 'border-[#0D7A73] bg-teal-50/70 ring-2 ring-[#0D7A73]/20',
    selectedIconBg: 'bg-[#0D7A73] text-white',
  },
  sky: {
    idleIconBg: 'bg-sky-50 text-[#0284C7]',
    selectedBorder: 'border-[#0284C7] bg-sky-50/80 ring-2 ring-[#0284C7]/20',
    selectedIconBg: 'bg-[#0284C7] text-white',
  },
  urgent: {
    idleIconBg: 'bg-rose-50 text-rose-700',
    selectedBorder: 'border-rose-700 bg-rose-50/80 ring-2 ring-rose-700/20',
    selectedIconBg: 'bg-rose-700 text-white',
  },
};

export function PictogramCard({ option, isSelected, onToggle }) {
  const { language, highContrast } = useAccessibility();
  const Icon = ICON_MAP[option.iconName] || LifeBuoy;
  const tone = TONE_CLASSES[option.tone] || TONE_CLASSES.navy;
  const localizedLabel =
    language !== 'en' && option.translations?.[language]
      ? option.translations[language]
      : null;

  return (
    <button
      type="button"
      onClick={() => onToggle(option)}
      aria-pressed={isSelected}
      className={`ab-card group relative flex min-h-[132px] w-full flex-col items-start justify-between rounded-2xl p-4 text-left transition-all ${
        isSelected
          ? `${tone.selectedBorder} shadow-sm`
          : 'hover:border-slate-400 hover:shadow-sm'
      } ${highContrast && isSelected ? 'bg-amber-50 border-black' : ''}`}
    >
      <div className="flex w-full items-start justify-between gap-2">
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${
            isSelected ? tone.selectedIconBg : tone.idleIconBg
          }`}
          aria-hidden="true"
        >
          <Icon className="h-6 w-6" />
        </span>

        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
            isSelected
              ? 'border-[#0F294A] bg-[#0F294A] text-white'
              : 'border-slate-300 bg-white text-transparent'
          }`}
          aria-hidden="true"
        >
          <Check className="h-4 w-4" />
        </span>
      </div>

      <div className="mt-3 w-full">
        <p className="text-base font-semibold leading-snug text-slate-900">
          {option.label}
        </p>
        {localizedLabel && (
          <p className="mt-1 text-sm font-medium text-[#0D7A73]">
            {localizedLabel}
          </p>
        )}
        <p className="mt-1 text-xs font-medium text-slate-500">
          {option.category}
        </p>
      </div>
    </button>
  );
}
