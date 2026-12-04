import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Accessibility,
  Contrast,
  Keyboard,
  Mic,
  Navigation,
  Square,
  Type,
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
  { label: 'Go to Patient Communication Bridge', to: '/patient' },
  { label: 'Go to Autism Support Section', to: '/autism' },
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
        className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-5 text-sm text-slate-800"
      >
        <Accessibility className="mt-0.5 h-5 w-5 shrink-0 text-[#0F294A]" aria-hidden="true" />
        <div>
          <h2 className="font-bold text-[#0F294A]">
            Screen-Reader Compatibility (NVDA &amp; Semantic Landmarks)
          </h2>
          <p className="mt-1 leading-relaxed text-slate-700">
            This workspace is structured with HTML5 landmarks, logical heading levels, explicit form labels, focus rings, and polite ARIA live announcements.
          </p>
          <p className="mt-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#0F294A]">
            Live Status Announcement: {announcement}
          </p>
        </div>
      </div>

      {/* Adjustable Text Size & High Contrast */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section aria-labelledby="blind-text-size-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0F294A]">
              <Type className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="blind-text-size-heading" className="text-lg font-bold text-[#0F294A]">
                Adjustable Text Size
              </h2>
              <p className="text-xs text-slate-600">
                Current setting: <strong className="uppercase">{fontSize}</strong>
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5" role="radiogroup" aria-labelledby="blind-text-size-heading">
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
                  className={`min-h-[52px] rounded-xl border px-4 py-3 text-sm font-bold transition-colors ${
                    active
                      ? 'border-[#0F294A] bg-[#0F294A] text-white'
                      : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="blind-contrast-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
              <Contrast className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="blind-contrast-heading" className="text-lg font-bold text-[#0F294A]">
                High Contrast Mode
              </h2>
              <p className="text-xs text-slate-600">
                Current mode: <strong>{highContrast ? 'High Contrast Active' : 'Standard Mode'}</strong>
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={!highContrast}
              onClick={() => {
                setHighContrast(false);
                setAnnouncement('Standard contrast mode selected.');
              }}
              className={`min-h-[54px] rounded-xl border px-4 py-3 text-sm font-bold ${
                !highContrast
                  ? 'border-[#0F294A] bg-[#0F294A] text-white'
                  : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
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
              className={`min-h-[54px] rounded-xl border px-4 py-3 text-sm font-bold ${
                highContrast
                  ? 'border-black bg-black text-white'
                  : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
              }`}
            >
              High Contrast (2px Borders)
            </button>
          </div>
        </section>
      </div>

      {/* Text-to-Speech & Audio-Based Assistance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section aria-labelledby="blind-tts-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="blind-tts-heading" className="text-lg font-bold text-[#0F294A]">
                  Text-to-Speech &amp; Audio Assistance
                </h2>
                <p className="text-xs text-slate-600">
                  Browser speech synthesis preview + Phase 2 audio assistant scaffold
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={ttsEnabled}
              onClick={() => {
                setTtsEnabled((v) => !v);
                setAnnouncement(`Text-to-speech ${!ttsEnabled ? 'enabled' : 'disabled'}.`);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                ttsEnabled
                  ? 'bg-[#0D7A73] text-white'
                  : 'border border-slate-300 bg-white text-slate-700'
              }`}
            >
              {ttsEnabled ? 'Audio Enabled' : 'Audio Muted'}
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <label htmlFor="blind-tts-sample" className="block text-sm font-semibold text-slate-800">
              Text to read aloud
            </label>
            <textarea
              id="blind-tts-sample"
              rows={3}
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 focus:border-[#0F294A] focus:bg-white focus:outline-none"
            />
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={!ttsEnabled || !speechSynthesis.isSupported}
                onClick={handleAnnounceAndSpeak}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#173a66] disabled:bg-slate-300"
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
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                <Square className="h-4 w-4" aria-hidden="true" />
                <span>Stop</span>
              </button>
            </div>
            {!speechSynthesis.isSupported && (
              <p className="text-xs font-medium text-amber-800">
                Browser speech synthesis is unavailable in this environment; NVDA or your OS screen reader can still read all page content directly.
              </p>
            )}
          </div>
        </section>

        {/* Voice-Based Navigation Placeholder */}
        <section aria-labelledby="blind-voice-nav-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
              <Mic className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="blind-voice-nav-heading" className="text-lg font-bold text-[#0F294A]">
                Voice-Based Navigation Architecture
              </h2>
              <p className="text-xs text-slate-600">
                Prepared command slots for hands-free navigation in Phase 2
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-dashed border-sky-300 bg-sky-50/60 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F294A]">
              Planned Voice Command Intents (Phase 2)
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
              <li>• “Open Patient Communication Bridge”</li>
              <li>• “Read current page summary”</li>
              <li>• “Increase text size / Enable high contrast”</li>
              <li>• “Go back to Home categories”</li>
            </ul>
          </div>

          <div className="mt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Accessible Quick Navigation Links
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {LANDMARK_ROUTES.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0F294A] hover:bg-slate-100"
                >
                  <Navigation className="h-3.5 w-3.5 text-[#0D7A73]" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Keyboard Navigation Guide */}
      <section aria-labelledby="blind-keyboard-heading" className="ab-card rounded-2xl p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <Keyboard className="h-5 w-5 text-[#0F294A]" aria-hidden="true" />
          <h2 id="blind-keyboard-heading" className="text-lg font-bold text-[#0F294A]">
            Keyboard Navigation Reference
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {KEYBOARD_SHORTCUTS.map((item) => (
            <div
              key={item.keys}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <kbd className="inline-block rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-bold text-[#0F294A]">
                {item.keys}
              </kbd>
              <p className="mt-2 text-sm text-slate-700">{item.action}</p>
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
