import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Accessibility,
  Navigation,
  Square,
  Volume2,
} from 'lucide-react';
import { AiPlaceholderCard } from '../components/AiPlaceholderCard';
import { useAccessibility } from '../context/AccessibilityContext';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { BLIND_VOICE_AI_CONTRACT } from '../services/ai/blindVoiceAiService';

const KEYBOARD_SHORTCUTS = [
  { keys: 'Tab / Shift + Tab', action: 'Move forward or backward through buttons, inputs, and links.' },
  { keys: 'Enter / Space', action: 'Activate the currently focused button, toggle, or navigation link.' },
  { keys: 'NVDA + F7', action: 'Open the NVDA Elements List to jump by headings, links, or landmarks.' },
  { keys: 'Skip Link (First Tab)', action: 'Jump directly past the top navigation bar into main section content.' },
];

const LANDMARK_ROUTES = [
  { label: 'Go to Patient Communication Bridge', to: '/patient/dashboard' },
  { label: 'Go to Knowledge Hub', to: '/knowledge-hub' },
  { label: 'Go to Deafblind Accessibility Section', to: '/deafblind' },
  { label: 'Go to Full Accessibility Settings', to: '/accessibility' },
];

export function BlindAccessibilitySection() {
  const {
    fontSize,
    setFontSize,
    highContrast,
    setHighContrast,
    ttsEnabled,
    setTtsEnabled,
    speechLocale,
  } = useAccessibility();

  const speechSynthesis = useSpeechSynthesis({
    enabled: ttsEnabled,
    language: speechLocale,
  });

  const [announcement, setAnnouncement] = useState(
    'Blind Accessibility section loaded. All controls use semantic headings, explicit ARIA labels, and keyboard focus indicators.'
  );
  const [sampleText, setSampleText] = useState(
    'Welcome to the Blind Accessibility workspace. You can adjust text size, toggle high contrast, or test browser speech synthesis.'
  );

  const handleAnnounceAndSpeak = () => {
    setAnnouncement('Reading sample accessibility summary aloud.');
    speechSynthesis.speak(sampleText);
  };

  return (
    <div className="space-y-8">
      {/* Live Region for Screen Readers (NVDA) */}
      <div
        role="status"
        aria-live="polite"
        className="flex items-start gap-3 border-l-2 border-[#159A96] bg-[#DDF3F0]/75 px-4 py-3.5 text-sm text-[#172B3A]"
      >
        <Accessibility className="mt-0.5 h-4 w-4 shrink-0 text-[#245B85]" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-[#0D6E6B]">
            Screen-Reader Compatibility (NVDA &amp; Semantic Landmarks)
          </h2>
          <p className="mt-0.5 leading-relaxed text-[#516170]">
            This workspace is structured with HTML5 landmarks, logical heading levels, explicit form labels, focus rings, and polite ARIA live announcements.
          </p>
          <p className="mt-2 border-t border-[#E1E8ED] pt-2 text-xs font-medium text-[#0D6E6B]">
            Live Status Announcement: {announcement}
          </p>
        </div>
      </div>

      {/* Adjustable Text Size & High Contrast */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section aria-labelledby="blind-text-size-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <div>
            <h2 id="blind-text-size-heading" className="text-base font-semibold text-[#172B3A]">
              Adjustable Text Size
            </h2>
            <p className="mt-0.5 text-xs text-[#516170]">
              Current setting: <strong className="uppercase text-[#0D6E6B]">{fontSize}</strong>
            </p>
          </div>

          <div
            className="mt-4 grid grid-cols-2 gap-2"
            role="radiogroup"
            aria-labelledby="blind-text-size-heading"
          >
            {[
              { id: 'small', label: 'Small (14px)' },
              { id: 'normal', label: 'Normal (16px)' },
              { id: 'large', label: 'Large (18.5px)' },
              { id: 'xlarge', label: 'Extra Large (21px)' },
            ].map((opt) => {
              const active = fontSize === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setFontSize(opt.id);
                    setAnnouncement(`Text size changed to ${opt.label}.`);
                  }}
                  className={`min-h-[46px] rounded-md border px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? 'border-[#159A96] bg-[#245B85] text-[#FFFFFF]'
                      : 'border-[#CBD6DF] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="blind-contrast-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <div>
            <h2 id="blind-contrast-heading" className="text-base font-semibold text-[#172B3A]">
              High Contrast Mode
            </h2>
            <p className="mt-0.5 text-xs text-[#516170]">
              Current mode:{' '}
              <strong className="text-[#0D6E6B]">
                {highContrast ? 'High Contrast Active' : 'Standard Mode'}
              </strong>
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={!highContrast}
              onClick={() => {
                setHighContrast(false);
                setAnnouncement('Standard contrast mode selected.');
              }}
              className={`min-h-[48px] rounded-md border px-4 py-2.5 text-sm font-semibold transition-colors ${
                !highContrast
                  ? 'border-[#159A96] bg-[#245B85] text-[#FFFFFF]'
                  : 'border-[#CBD6DF] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
              }`}
            >
              Standard Contrast
            </button>
            <button
              type="button"
              aria-pressed={highContrast}
              onClick={() => {
                setHighContrast(true);
                setAnnouncement('High contrast mode enabled.');
              }}
              className={`min-h-[48px] rounded-md border px-4 py-2.5 text-sm font-semibold transition-colors ${
                highContrast
                  ? 'border-[#142B4A] bg-[#142B4A] text-[#FFFFFF]'
                  : 'border-[#CBD6DF] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
              }`}
            >
              High Contrast (2px Borders)
            </button>
          </div>
        </section>
      </div>

      {/* Text-to-Speech & Audio-Based Assistance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section aria-labelledby="blind-tts-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="blind-tts-heading" className="text-base font-semibold text-[#172B3A]">
                Text-to-Speech &amp; Audio Assistance
              </h2>
              <p className="mt-0.5 text-xs text-[#516170]">
                Browser speech synthesis preview + Phase 2 audio assistant scaffold
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={ttsEnabled}
              onClick={() => {
                setTtsEnabled((v) => !v);
                setAnnouncement(`Text-to-speech ${!ttsEnabled ? 'enabled' : 'disabled'}.`);
              }}
              className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                ttsEnabled
                  ? 'bg-[#245B85] text-[#FFFFFF]'
                  : 'border border-[#CBD6DF] bg-[#F3F6F8] text-[#172B3A]'
              }`}
            >
              {ttsEnabled ? 'Audio Enabled' : 'Audio Muted'}
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <label htmlFor="blind-tts-sample" className="block text-sm font-medium text-[#172B3A]">
              Text to read aloud
            </label>
            <textarea
              id="blind-tts-sample"
              rows={3}
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="ab-input w-full rounded-md p-3 text-sm"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!ttsEnabled || !speechSynthesis.isSupported}
                onClick={handleAnnounceAndSpeak}
                className="ab-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-md px-4 py-2 text-sm disabled:opacity-50"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Read Aloud</span>
              </button>
              <button
                type="button"
                disabled={!speechSynthesis.isSpeaking}
                onClick={() => {
                  speechSynthesis.stop();
                  setAnnouncement('Stopped audio playback.');
                }}
                className="ab-btn-secondary inline-flex min-h-[42px] items-center gap-2 rounded-md px-4 py-2 text-sm disabled:opacity-50"
              >
                <Square className="h-4 w-4" aria-hidden="true" />
                <span>Stop</span>
              </button>
            </div>
            {!speechSynthesis.isSupported && (
              <p className="text-xs font-medium text-[#8A5300]">
                Browser speech synthesis is unavailable in this environment; NVDA or your OS screen reader can still read all page content directly.
              </p>
            )}
          </div>
        </section>

        {/* Voice-Based Navigation Placeholder */}
        <section aria-labelledby="blind-voice-nav-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <div>
            <h2 id="blind-voice-nav-heading" className="text-base font-semibold text-[#172B3A]">
              Voice-Based Navigation Architecture
            </h2>
            <p className="mt-0.5 text-xs text-[#516170]">
              Prepared command slots for hands-free navigation in Phase 2
            </p>
          </div>

          <div className="mt-4 border-l-2 border-[#CBD6DF] bg-[#DDF3F0]/50 px-3.5 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#516170]">
              Planned Voice Command Intents (Phase 2)
            </p>
            <ul className="mt-1.5 space-y-1 text-sm text-[#172B3A]">
              <li>• “Open Patient Communication Bridge”</li>
              <li>• “Read current page summary”</li>
              <li>• “Increase text size / Enable high contrast”</li>
              <li>• “Go back to Home categories”</li>
            </ul>
          </div>

          <div className="mt-4 border-t border-[#E1E8ED] pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#516170]">
              Accessible Quick Navigation Links
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {LANDMARK_ROUTES.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#E1E8ED] bg-[#F3F6F8] px-3 py-2 text-xs font-semibold text-[#0D6E6B] transition-colors hover:bg-[#E8EEF3]"
                >
                  <Navigation className="h-3.5 w-3.5 text-[#245B85]" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Keyboard Navigation Guide */}
      <section aria-labelledby="blind-keyboard-heading" className="space-y-3">
        <div className="border-b border-[#E1E8ED] pb-2.5">
          <h2 id="blind-keyboard-heading" className="text-base font-semibold text-[#172B3A]">
            Keyboard Navigation Reference
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[#E1E8ED] bg-[#E1E8ED] sm:grid-cols-2">
          {KEYBOARD_SHORTCUTS.map((item) => (
            <div key={item.keys} className="bg-[#FFFFFF] p-4 sm:p-5">
              <kbd className="inline-block rounded border border-[#CBD6DF] bg-[#DDF3F0] px-2 py-0.5 font-mono text-xs font-semibold text-[#0D6E6B]">
                {item.keys}
              </kbd>
              <p className="mt-2 text-sm leading-relaxed text-[#516170]">{item.action}</p>
            </div>
          ))}
        </div>
      </section>

      <AiPlaceholderCard
        title="Blind User Voice Assistance"
        modulePath="frontend/src/services/ai/blindVoiceAiService.js"
        description="Modular interface prepared for Phase 2 conversational voice navigation, spoken page summaries, and screen-reader-safe audio guidance."
        plannedCapabilities={BLIND_VOICE_AI_CONTRACT.capabilities}
        safetyNote={BLIND_VOICE_AI_CONTRACT.disclaimer}
      />
    </div>
  );
}
