import { RotateCcw } from 'lucide-react';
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
      <div className="ab-card divide-y divide-[#E1E8ED] rounded-lg">
        {/* Font Size */}
        <section className="p-5 sm:p-6" aria-labelledby="font-size-heading">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="max-w-md">
              <h2 id="font-size-heading" className="text-base font-semibold text-[#172B3A]">
                Text Size
              </h2>
              <p className="mt-1 text-sm text-[#516170]">
                Scale interface typography across every workspace.
              </p>
            </div>

            <div
              className="grid grid-cols-2 gap-2 sm:grid-cols-4"
              role="radiogroup"
              aria-labelledby="font-size-heading"
            >
              {FONT_OPTIONS.map((option) => {
                const active = fontSize === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setFontSize(option.id)}
                    className={`min-h-[44px] rounded-md border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-[#245B85] bg-[#245B85] text-[#FFFFFF]'
                        : 'border-[#CBD6DF] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
                    }`}
                  >
                    <span className="block text-xs font-semibold">{option.label}</span>
                    <span
                      className={`block text-[11px] ${
                        active ? 'text-[#DDF3F0]' : 'text-[#637381]'
                      }`}
                    >
                      {option.sample}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Contrast */}
        <section className="p-5 sm:p-6" aria-labelledby="contrast-heading">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="max-w-md">
              <h2 id="contrast-heading" className="text-base font-semibold text-[#172B3A]">
                Contrast Mode
              </h2>
              <p className="mt-1 text-sm text-[#516170]">
                Choose between clinical light-slate surfaces or reinforced 2px high-contrast borders.
              </p>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="radiogroup"
              aria-labelledby="contrast-heading"
            >
              <button
                type="button"
                role="radio"
                aria-checked={!highContrast}
                onClick={() => setHighContrast(false)}
                className={`min-h-[42px] rounded-md border px-4 py-2 text-sm font-semibold transition-colors ${
                  !highContrast
                    ? 'border-[#245B85] bg-[#245B85] text-[#FFFFFF]'
                    : 'border-[#CBD6DF] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
                }`}
              >
                Standard Clinical
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={highContrast}
                onClick={() => setHighContrast(true)}
                className={`min-h-[42px] rounded-md border px-4 py-2 text-sm font-semibold transition-colors ${
                  highContrast
                    ? 'border-[#142B4A] bg-[#142B4A] text-[#FFFFFF]'
                    : 'border-[#CBD6DF] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
                }`}
              >
                High Contrast
              </button>
            </div>
          </div>
        </section>

        {/* Reduced Motion */}
        <section className="p-5 sm:p-6" aria-labelledby="motion-heading">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 id="motion-heading" className="text-base font-semibold text-[#172B3A]">
                Reduced Motion
              </h2>
              <p className="mt-1 text-sm text-[#516170]">
                Minimize transitions and visual movement across pages ({reducedMotion ? 'Enabled' : 'Standard'}).
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={reducedMotion}
              aria-labelledby="motion-heading"
              onClick={() => setReducedMotion((prev) => !prev)}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
                reducedMotion
                  ? 'border-[#159A96] bg-[#159A96]'
                  : 'border-[#CBD6DF] bg-[#E8EEF3]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-[#FFFFFF] shadow-sm transition-transform ${
                  reducedMotion ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Text-to-Speech */}
        <section className="p-5 sm:p-6" aria-labelledby="speech-heading">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 id="speech-heading" className="text-base font-semibold text-[#172B3A]">
                Text-to-Speech Playback
              </h2>
              <p className="mt-1 text-sm text-[#516170]">
                Enable audio playback controls for messages and lessons ({ttsEnabled ? 'Enabled' : 'Disabled'}).
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={ttsEnabled}
              aria-labelledby="speech-heading"
              onClick={() => setTtsEnabled((prev) => !prev)}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
                ttsEnabled
                  ? 'border-[#159A96] bg-[#159A96]'
                  : 'border-[#CBD6DF] bg-[#E8EEF3]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-[#FFFFFF] shadow-sm transition-transform ${
                  ttsEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Language */}
        <section className="p-5 sm:p-6" aria-labelledby="language-heading">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="max-w-md">
              <h2 id="language-heading" className="text-base font-semibold text-[#172B3A]">
                Preferred Language
              </h2>
              <p className="mt-1 text-sm text-[#516170]">
                Applies to pictogram card subtitles, Knowledge Hub cards, and browser speech locale.
              </p>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="radiogroup"
              aria-labelledby="language-heading"
            >
              {LANGUAGE_OPTIONS.map((option) => {
                const active = language === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setLanguage(option.code)}
                    className={`min-h-[42px] rounded-md border px-4 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? 'border-[#245B85] bg-[#245B85] text-[#FFFFFF]'
                        : 'border-[#CBD6DF] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={resetSettings}
          className="ab-btn-secondary inline-flex min-h-[40px] items-center gap-2 rounded-md px-4 py-2 text-sm"
        >
          <RotateCcw className="h-4 w-4 text-[#245B85]" aria-hidden="true" />
          <span>Reset to Defaults</span>
        </button>
      </div>
    </div>
  );
}
