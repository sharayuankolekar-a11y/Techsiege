import {
  Contrast,
  Globe,
  RotateCcw,
  Sparkles,
  Type,
  Volume2,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { LANGUAGE_OPTIONS } from '../data/communicationOptions';

const FONT_OPTIONS = [
  { id: 'small', label: 'Small', sample: '14px' },
  { id: 'normal', label: 'Normal', sample: '16px' },
  { id: 'large', label: 'Large', sample: '18.5px' },
  { id: 'xlarge', label: 'Extra Large', sample: '21px' },
];

export function AccessibilityPanel() {
  const {
    fontSize,
    setFontSize,
    highContrast,
    setHighContrast,
    reducedMotion,
    setReducedMotion,
    ttsEnabled,
    setTtsEnabled,
    language,
    setLanguage,
    resetSettings,
  } = useAccessibility();

  return (
    <div className="space-y-6">
      {/* Font Size */}
      <section className="ab-card rounded-2xl p-6 shadow-sm" aria-labelledby="font-size-heading">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0F294A]">
            <Type className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="font-size-heading" className="text-lg font-bold text-slate-900">
              Font Size
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Adjust text scaling across the entire application for comfortable reading.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4" role="radiogroup" aria-labelledby="font-size-heading">
          {FONT_OPTIONS.map((option) => {
            const active = fontSize === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setFontSize(option.id)}
                className={`flex min-h-[56px] flex-col items-center justify-center rounded-xl border px-3 py-3 text-center transition-colors ${
                  active
                    ? 'border-[#0F294A] bg-[#0F294A] text-white shadow-sm'
                    : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
                }`}
              >
                <span className="text-sm font-bold">{option.label}</span>
                <span
                  className={`mt-0.5 text-xs ${
                    active ? 'text-sky-200' : 'text-slate-500'
                  }`}
                >
                  Base {option.sample}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Contrast */}
      <section className="ab-card rounded-2xl p-6 shadow-sm" aria-labelledby="contrast-heading">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
            <Contrast className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="contrast-heading" className="text-lg font-bold text-slate-900">
              Contrast
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Switch between calm healthcare tones and strengthened high-contrast borders and text.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-labelledby="contrast-heading">
          <button
            type="button"
            role="radio"
            aria-checked={!highContrast}
            onClick={() => setHighContrast(false)}
            className={`flex min-h-[56px] items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
              !highContrast
                ? 'border-[#0F294A] bg-[#0F294A] text-white'
                : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div>
              <p className="text-sm font-bold">Standard Mode</p>
              <p className={`text-xs ${!highContrast ? 'text-sky-200' : 'text-slate-500'}`}>
                Soft off-white surfaces and navy accents
              </p>
            </div>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={highContrast}
            onClick={() => setHighContrast(true)}
            className={`flex min-h-[56px] items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
              highContrast
                ? 'border-black bg-black text-white'
                : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div>
              <p className="text-sm font-bold">High Contrast Mode</p>
              <p className={`text-xs ${highContrast ? 'text-amber-300' : 'text-slate-500'}`}>
                Stronger 2px borders and maximum text contrast
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Motion & Speech */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="ab-card rounded-2xl p-6 shadow-sm" aria-labelledby="motion-heading">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="motion-heading" className="text-lg font-bold text-slate-900">
                  Motion
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Minimize transitions and visual animations across pages.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={reducedMotion}
              aria-labelledby="motion-heading"
              onClick={() => setReducedMotion((prev) => !prev)}
              className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors ${
                reducedMotion
                  ? 'border-[#0F294A] bg-[#0F294A]'
                  : 'border-slate-300 bg-slate-200'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                  reducedMotion ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          <p className="mt-3 text-xs font-semibold text-slate-600">
            Reduced Motion: {reducedMotion ? 'Enabled' : 'Standard transitions'}
          </p>
        </section>

        <section className="ab-card rounded-2xl p-6 shadow-sm" aria-labelledby="speech-heading">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="speech-heading" className="text-lg font-bold text-slate-900">
                  Speech
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Enable or disable text-to-speech playback controls.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={ttsEnabled}
              aria-labelledby="speech-heading"
              onClick={() => setTtsEnabled((prev) => !prev)}
              className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors ${
                ttsEnabled
                  ? 'border-[#0D7A73] bg-[#0D7A73]'
                  : 'border-slate-300 bg-slate-200'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                  ttsEnabled ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          <p className="mt-3 text-xs font-semibold text-slate-600">
            Text-to-Speech: {ttsEnabled ? 'Enabled' : 'Disabled'}
          </p>
        </section>
      </div>

      {/* Language */}
      <section className="ab-card rounded-2xl p-6 shadow-sm" aria-labelledby="language-heading">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0F294A]">
            <Globe className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="language-heading" className="text-lg font-bold text-slate-900">
              Language
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select your preferred language for verified pictogram card subtitles and browser speech recognition/synthesis locale. General interface headings remain in English in this prototype.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3" role="radiogroup" aria-labelledby="language-heading">
          {LANGUAGE_OPTIONS.map((option) => {
            const active = language === option.code;
            return (
              <button
                key={option.code}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setLanguage(option.code)}
                className={`flex min-h-[52px] items-center justify-center rounded-xl border px-4 py-3 text-sm font-bold transition-colors ${
                  active
                    ? 'border-[#0F294A] bg-[#0F294A] text-white'
                    : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={resetSettings}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Reset to Defaults</span>
        </button>
      </div>
    </div>
  );
}
