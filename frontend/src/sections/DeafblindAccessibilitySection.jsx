import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Delete,
  Hand,
  Info,
  Keyboard,
  MessageSquare,
  RotateCcw,
  Space,
  Vibrate,
} from 'lucide-react';
import { AiPlaceholderCard } from '../components/AiPlaceholderCard';
import { DEAFBLIND_AI_CONTRACT } from '../services/ai/deafblindAiService';
import {
  BRAILLE_ALPHABET,
  BRAILLE_WORDS,
  SIX_DOT_KEY_HINTS,
  decodeDotsToLetter,
  dotsToBrailleUnicode,
  formatDotsLabel,
} from '../utils/brailleMap';

const EMERGENCY_MESSAGES = [
  'I am deafblind and need immediate assistance.',
  'Please guide me safely to a staff member.',
  'I am experiencing pain and need medical help.',
  'Please communicate using my refreshable Braille display or tactile cues.',
];

const TACTILE_CONCEPTS = [
  {
    title: 'Refreshable Braille Displays',
    detail:
      'Dedicated hardware devices raise and lower physical pins to represent text sent from a screen reader or web page.',
  },
  {
    title: 'Tactile Sign Language & ProTactile',
    detail:
      'Hand-over-hand signing and structured touch cues on the arm or back convey both words and environmental context.',
  },
  {
    title: 'Print-on-Palm & Tactile Cards',
    detail:
      'Tracing block letters firmly on the palm or using raised-letter cards supports direct, low-tech partner communication.',
  },
];

export function DeafblindAccessibilitySection() {
  // 6-dot Braille keyboard state
  const [activeDots, setActiveDots] = useState([]);
  const [composedText, setComposedText] = useState('');

  // Braille alphabet & word learning
  const [selectedAlpha, setSelectedAlpha] = useState(BRAILLE_ALPHABET[0]);
  const [selectedWord, setSelectedWord] = useState(BRAILLE_WORDS[0]);

  // Partner communication & emergency state
  const [activeEmergency, setActiveEmergency] = useState('');
  const [partnerMessage, setPartnerMessage] = useState(
    'Hello, I am here to assist you. We are ready at the registration desk.'
  );
  const [partnerConfirmed, setPartnerConfirmed] = useState('');

  // Vibration preference settings
  const [vibrationPattern, setVibrationPattern] = useState('short-pulse');
  const [vibrationIntensity, setVibrationIntensity] = useState('medium');
  const [vibrationNotice, setVibrationNotice] = useState('');

  const decodedChar = decodeDotsToLetter(activeDots);
  const previewBrailleChar = dotsToBrailleUnicode(activeDots);

  const toggleDot = (dotNum) => {
    setActiveDots((prev) =>
      prev.includes(dotNum) ? prev.filter((d) => d !== dotNum) : [...prev, dotNum]
    );
  };

  const commitBrailleCharacter = () => {
    if (decodedChar) {
      setComposedText((prev) => prev + decodedChar);
      setActiveDots([]);
    }
  };

  const handleKeyboardPadKeyDown = (e) => {
    const keyMap = { f: 1, d: 2, s: 3, j: 4, k: 5, l: 6 };
    const lower = e.key.toLowerCase();
    if (keyMap[lower]) {
      e.preventDefault();
      toggleDot(keyMap[lower]);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      commitBrailleCharacter();
    } else if (e.key === ' ') {
      e.preventDefault();
      setComposedText((prev) => prev + ' ');
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      setComposedText((prev) => prev.slice(0, -1));
    }
  };

  const handleTestVibrationCue = () => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      const patterns = {
        'short-pulse': [120],
        'double-tap': [100, 90, 100],
        'urgent-triple': [180, 100, 180, 100, 220],
      };
      navigator.vibrate(patterns[vibrationPattern] || [120]);
      setVibrationNotice(
        `Vibration alert pattern "${vibrationPattern}" triggered if supported by device hardware.`
      );
    } else {
      setVibrationNotice(
        'Device vibration API is unavailable in this browser; visual and screen-reader status remains active.'
      );
    }
  };

  const wordBreakdown = selectedWord.word.split('').map((ch) => {
    const entry = BRAILLE_ALPHABET.find((a) => a.char === ch);
    return entry || { char: ch, dots: [], unicode: '⠀' };
  });

  return (
    <div className="space-y-8">
      {/* Assistive Technology Compatibility & Clear Boundaries */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-violet-200 bg-violet-50/70 p-5 text-sm text-slate-800"
      >
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-violet-700" aria-hidden="true" />
        <div className="space-y-1.5">
          <p className="font-bold text-[#0F294A]">
            Assistive Technology Compatibility &amp; Hardware Boundaries
          </p>
          <p className="leading-relaxed text-slate-700">
            This interface uses semantic HTML, explicit ARIA labels, and full keyboard navigation so it works with screen readers (such as <strong>NVDA</strong>, which is screen-reading software rather than a physical Braille device) and external <strong>refreshable Braille displays</strong>.
          </p>
          <p className="text-xs font-medium text-slate-600">
            Important: Standard phone or computer touchscreens cannot physically raise Braille dots, and haptic vibration alone does not provide complete deafblind communication.
          </p>
        </div>
      </div>

      {/* Six-Dot Braille Keyboard Interface */}
      <section
        aria-labelledby="six-dot-heading"
        className="ab-card rounded-2xl p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
              <Keyboard className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="six-dot-heading" className="text-lg font-bold text-[#0F294A]">
                Six-Dot Braille Keyboard Interface
              </h2>
              <p className="text-xs text-slate-600">
                Toggle Dots 1–6 below or focus the keypad area and press F, D, S (left) and J, K, L (right), Enter to add letter, Space for space.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveDots([]);
              setComposedText('');
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear All</span>
          </button>
        </div>

        <div
          tabIndex={0}
          onKeyDown={handleKeyboardPadKeyDown}
          aria-label="Interactive six-dot Braille input pad. Use keys F, D, S for dots 1, 2, 3 and J, K, L for dots 4, 5, 6. Press Enter to insert decoded letter."
          className="mt-5 grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 focus:border-[#0F294A] lg:grid-cols-12"
        >
          {/* 2x3 Braille Cell */}
          <div className="flex flex-col items-center justify-center lg:col-span-5">
            <div className="grid grid-cols-2 gap-3" role="group" aria-label="Braille cell dots 1 through 6">
              {[1, 4, 2, 5, 3, 6].map((dotNum) => {
                const hint = SIX_DOT_KEY_HINTS.find((h) => h.dot === dotNum);
                const raised = activeDots.includes(dotNum);
                return (
                  <button
                    key={dotNum}
                    type="button"
                    aria-pressed={raised}
                    aria-label={`Dot ${dotNum} (${hint.position}), keyboard key ${hint.key}`}
                    onClick={() => toggleDot(dotNum)}
                    className={`flex h-16 w-24 flex-col items-center justify-center rounded-2xl border-2 text-sm font-bold transition-colors ${
                      raised
                        ? 'border-[#0F294A] bg-[#0F294A] text-white shadow-sm'
                        : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <span>Dot {dotNum}</span>
                    <span className={`text-[11px] ${raised ? 'text-sky-200' : 'text-slate-500'}`}>
                      Key {hint.key}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Output & Controls */}
          <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Current Cell Preview
                </p>
                <div className="mt-2 flex items-center gap-3">
                  <span className="text-4xl font-bold text-[#0F294A]" aria-hidden="true">
                    {previewBrailleChar}
                  </span>
                  <div>
                    <p className="text-lg font-extrabold text-[#0D7A73]">
                      {decodedChar ? `Letter ${decodedChar}` : 'No exact letter'}
                    </p>
                    <p className="text-xs text-slate-600">{formatDotsLabel(activeDots)}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Composed Braille Text
                </p>
                <p
                  aria-live="polite"
                  className="mt-2 min-h-[40px] break-words font-mono text-lg font-bold text-[#0F294A]"
                >
                  {composedText || '—'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={!decodedChar}
                onClick={commitBrailleCharacter}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173a66] disabled:bg-slate-300"
              >
                <span>Insert Letter {decodedChar || ''}</span>
              </button>
              <button
                type="button"
                onClick={() => setComposedText((prev) => prev + ' ')}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Space className="h-4 w-4" aria-hidden="true" />
                <span>Space</span>
              </button>
              <button
                type="button"
                disabled={!composedText}
                onClick={() => setComposedText((prev) => prev.slice(0, -1))}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                <Delete className="h-4 w-4" aria-hidden="true" />
                <span>Backspace</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Braille Learning Interface: Alphabet Reference + Word Learning */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="braille-alpha-heading"
          className="ab-card rounded-2xl p-6 shadow-xs lg:col-span-7"
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-violet-700" aria-hidden="true" />
            <h2 id="braille-alpha-heading" className="text-lg font-bold text-[#0F294A]">
              Braille Alphabet Reference (Grade 1)
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-7">
            {BRAILLE_ALPHABET.map((entry) => (
              <button
                key={entry.char}
                type="button"
                onClick={() => setSelectedAlpha(entry)}
                aria-label={`Braille letter ${entry.char}, ${formatDotsLabel(entry.dots)}`}
                className={`flex min-h-[54px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 transition-colors ${
                  selectedAlpha.char === entry.char
                    ? 'border-[#0F294A] bg-[#0F294A] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span className="text-lg leading-none" aria-hidden="true">
                  {entry.unicode}
                </span>
                <span className="mt-1 text-xs font-bold">{entry.char}</span>
              </button>
            ))}
          </div>

          <div
            aria-live="polite"
            className="mt-4 flex items-center justify-between rounded-xl border border-violet-200 bg-violet-50/70 px-4 py-3"
          >
            <div>
              <p className="text-sm font-bold text-[#0F294A]">
                Letter {selectedAlpha.char} &middot; {formatDotsLabel(selectedAlpha.dots)}
              </p>
              <p className="text-xs text-slate-600">
                Unicode Braille pattern output for screen readers and Braille displays
              </p>
            </div>
            <span className="text-3xl font-bold text-violet-800" aria-hidden="true">
              {selectedAlpha.unicode}
            </span>
          </div>
        </section>

        {/* Braille Word Learning */}
        <section
          aria-labelledby="braille-word-heading"
          className="ab-card rounded-2xl p-6 shadow-xs lg:col-span-5"
        >
          <h2 id="braille-word-heading" className="text-lg font-bold text-[#0F294A]">
            Braille Word Learning
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Select an essential healthcare word to inspect each letter&apos;s dot pattern.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {BRAILLE_WORDS.map((item) => (
              <button
                key={item.word}
                type="button"
                onClick={() => setSelectedWord(item)}
                className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                  selectedWord.word === item.word
                    ? 'border-[#0D7A73] bg-[#0D7A73] text-white'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {item.word}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-bold text-[#0F294A]">
              {selectedWord.word} — <span className="font-normal text-slate-600">{selectedWord.meaning}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {wordBreakdown.map((letter, idx) => (
                <div
                  key={`${letter.char}-${idx}`}
                  className="flex flex-col items-center rounded-xl border border-slate-200 bg-white px-3 py-2"
                >
                  <span className="text-2xl text-[#0F294A]" aria-hidden="true">
                    {letter.unicode}
                  </span>
                  <span className="text-xs font-bold text-slate-900">{letter.char}</span>
                  <span className="text-[10px] text-slate-500">
                    {letter.dots.join(',')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Emergency Messages, Partner Interface & Tactile Concepts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Predefined Emergency Messages */}
        <section aria-labelledby="deafblind-emergency-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-rose-600" aria-hidden="true" />
            <h2 id="deafblind-emergency-heading" className="text-base font-bold text-[#0F294A]">
              Predefined Emergency Messages
            </h2>
          </div>

          <div className="mt-4 space-y-2">
            {EMERGENCY_MESSAGES.map((msg) => (
              <button
                key={msg}
                type="button"
                onClick={() => setActiveEmergency(msg)}
                className={`w-full rounded-xl border p-3 text-left text-xs font-semibold transition-colors ${
                  activeEmergency === msg
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : 'border-rose-200 bg-rose-50/50 text-slate-900 hover:bg-rose-50'
                }`}
              >
                {msg}
              </button>
            ))}
          </div>

          {activeEmergency && (
            <div
              role="status"
              aria-live="assertive"
              className="mt-3 rounded-xl border-2 border-rose-600 bg-white p-3 text-xs font-bold text-rose-900"
            >
              Active Alert Display: {activeEmergency}
            </div>
          )}
        </section>

        {/* Accessible Communication Partner Interface */}
        <section aria-labelledby="deafblind-partner-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="h-5 w-5 text-[#0D7A73]" aria-hidden="true" />
            <h2 id="deafblind-partner-heading" className="text-base font-bold text-[#0F294A]">
              Communication Partner Interface
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            For staff or companions typing clear text for screen-reader or Braille-display output.
          </p>

          <label htmlFor="partner-message-input" className="sr-only">
            Message for deafblind user
          </label>
          <textarea
            id="partner-message-input"
            rows={3}
            value={partnerMessage}
            onChange={(e) => {
              setPartnerConfirmed('');
              setPartnerMessage(e.target.value);
            }}
            className="mt-3 w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 focus:border-[#0F294A] focus:bg-white focus:outline-none"
          />

          <button
            type="button"
            onClick={() => setPartnerConfirmed(partnerMessage.trim())}
            className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-bold text-white hover:bg-[#173a66]"
          >
            Publish to Accessible Output Region
          </button>

          {partnerConfirmed && (
            <div
              role="region"
              aria-label="Partner message output"
              aria-live="polite"
              className="mt-3 rounded-xl border border-teal-300 bg-teal-50 p-3 text-sm font-semibold text-[#0F294A]"
            >
              {partnerConfirmed}
            </div>
          )}
        </section>

        {/* Customizable Vibration Settings */}
        <section aria-labelledby="deafblind-vibration-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Vibrate className="h-5 w-5 text-violet-700" aria-hidden="true" />
            <h2 id="deafblind-vibration-heading" className="text-base font-bold text-[#0F294A]">
              Customizable Vibration Cue Settings
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Configure simple alert cue preferences (for attention signaling alongside Braille/screen-reader tools).
          </p>

          <div className="mt-3 space-y-3">
            <div>
              <label htmlFor="vibration-pattern-select" className="block text-xs font-bold text-slate-700">
                Attention Cue Pattern
              </label>
              <select
                id="vibration-pattern-select"
                value={vibrationPattern}
                onChange={(e) => setVibrationPattern(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
              >
                <option value="short-pulse">Short Single Pulse (Attention)</option>
                <option value="double-tap">Double Pulse (Message Ready)</option>
                <option value="urgent-triple">Triple Pulse (Urgent Cue)</option>
              </select>
            </div>

            <div>
              <span className="block text-xs font-bold text-slate-700">Preferred Intensity</span>
              <div className="mt-1 flex gap-2">
                {['gentle', 'medium', 'strong'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setVibrationIntensity(level)}
                    className={`flex-1 rounded-xl border py-2 text-xs font-bold capitalize ${
                      vibrationIntensity === level
                        ? 'border-[#0F294A] bg-[#0F294A] text-white'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleTestVibrationCue}
              className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl border border-violet-300 bg-violet-50 px-4 py-2 text-xs font-bold text-violet-900 hover:bg-violet-100"
            >
              Test Attention Cue
            </button>

            {vibrationNotice && (
              <p aria-live="polite" className="text-xs font-medium text-slate-600">
                {vibrationNotice}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Tactile Communication Concepts */}
      <section aria-labelledby="tactile-concepts-heading" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Hand className="h-5 w-5 text-violet-700" aria-hidden="true" />
          <h2 id="tactile-concepts-heading" className="text-xl font-bold text-[#0F294A]">
            Tactile Communication Concepts
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {TACTILE_CONCEPTS.map((concept) => (
            <article key={concept.title} className="ab-card rounded-2xl p-5 shadow-xs">
              <h3 className="text-base font-bold text-[#0F294A]">{concept.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{concept.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <AiPlaceholderCard
        title="Deafblind Braille Assistance"
        modulePath="frontend/src/services/ai/deafblindAiService.js"
        description="Prepared architecture for Phase 2 concise Braille-display text summarization and partner message formatting."
        plannedCapabilities={DEAFBLIND_AI_CONTRACT.capabilities}
        safetyNote={DEAFBLIND_AI_CONTRACT.disclaimer}
      />
    </div>
  );
}
