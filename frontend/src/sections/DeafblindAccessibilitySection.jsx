import { useState } from 'react';
import {
  AlertTriangle,
  Delete,
  Info,
  RotateCcw,
  Space,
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
        className="flex items-start gap-3 border-l-2 border-[#159A96] bg-[#DDF3F0]/75 px-4 py-3.5 text-sm text-[#172B3A]"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#245B85]" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-[#0D6E6B]">
            Assistive Technology Compatibility &amp; Hardware Boundaries
          </p>
          <p className="leading-relaxed text-[#516170]">
            This interface uses semantic HTML, explicit ARIA labels, and full keyboard navigation so it works with screen readers (such as <strong className="text-[#172B3A]">NVDA</strong>, which is screen-reading software rather than a physical Braille device) and external <strong className="text-[#172B3A]">refreshable Braille displays</strong>.
          </p>
          <p className="text-xs font-medium text-[#637381]">
            Important: Standard phone or computer touchscreens cannot physically raise Braille dots, and haptic vibration alone does not provide complete deafblind communication.
          </p>
        </div>
      </div>

      {/* Six-Dot Braille Keyboard Interface */}
      <section aria-labelledby="six-dot-heading" className="ab-card rounded-lg p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="six-dot-heading" className="text-base font-semibold text-[#172B3A]">
              Six-Dot Braille Keyboard Interface
            </h2>
            <p className="mt-0.5 text-xs text-[#516170]">
              Toggle Dots 1–6 below or focus the keypad area and press F, D, S (left) and J, K, L (right), Enter to add letter, Space for space.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveDots([]);
              setComposedText('');
            }}
            className="ab-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear All</span>
          </button>
        </div>

        <div
          tabIndex={0}
          onKeyDown={handleKeyboardPadKeyDown}
          aria-label="Interactive six-dot Braille input pad. Use keys F, D, S for dots 1, 2, 3 and J, K, L for dots 4, 5, 6. Press Enter to insert decoded letter."
          className="mt-4 grid grid-cols-1 gap-6 rounded-md border border-[#E1E8ED] bg-[#F3F6F8] p-5 focus:border-[#159A96] lg:grid-cols-12"
        >
          {/* 2x3 Braille Cell */}
          <div className="flex flex-col items-center justify-center lg:col-span-5">
            <div
              className="grid grid-cols-2 gap-2.5"
              role="group"
              aria-label="Braille cell dots 1 through 6"
            >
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
                    className={`flex h-16 w-24 flex-col items-center justify-center rounded-md border-2 text-sm font-semibold transition-colors ${
                      raised
                        ? 'border-[#159A96] bg-[#245B85] text-[#FFFFFF]'
                        : 'border-[#CBD6DF] bg-[#FFFFFF] text-[#172B3A] hover:bg-[#E8EEF3]'
                    }`}
                  >
                    <span>Dot {dotNum}</span>
                    <span className={`text-[11px] ${raised ? 'text-[#DDF3F0]' : 'text-[#516170]'}`}>
                      Key {hint.key}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Output & Controls */}
          <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-md border border-[#E1E8ED] bg-[#E1E8ED] sm:grid-cols-2">
              <div className="bg-[#FFFFFF] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#516170]">
                  Current Cell Preview
                </p>
                <div className="mt-2 flex items-center gap-3">
                  <span className="text-4xl font-semibold text-[#0D6E6B]" aria-hidden="true">
                    {previewBrailleChar}
                  </span>
                  <div>
                    <p className="text-base font-semibold text-[#0D6E6B]">
                      {decodedChar ? `Letter ${decodedChar}` : 'No exact letter'}
                    </p>
                    <p className="text-xs text-[#516170]">{formatDotsLabel(activeDots)}</p>
                  </div>
                </div>
              </div>

              <div className="bg-[#FFFFFF] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#516170]">
                  Composed Braille Text
                </p>
                <p
                  aria-live="polite"
                  className="mt-2 min-h-[40px] break-words font-mono text-lg font-semibold text-[#0D6E6B]"
                >
                  {composedText || '—'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!decodedChar}
                onClick={commitBrailleCharacter}
                className="ab-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-md px-4 py-2 text-sm disabled:opacity-50"
              >
                <span>Insert Letter {decodedChar || ''}</span>
              </button>
              <button
                type="button"
                onClick={() => setComposedText((prev) => prev + ' ')}
                className="ab-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-md px-4 py-2 text-sm"
              >
                <Space className="h-4 w-4" aria-hidden="true" />
                <span>Space</span>
              </button>
              <button
                type="button"
                disabled={!composedText}
                onClick={() => setComposedText((prev) => prev.slice(0, -1))}
                className="ab-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-md px-4 py-2 text-sm disabled:opacity-50"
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
          className="ab-card rounded-lg p-5 sm:p-6 lg:col-span-7"
        >
          <h2 id="braille-alpha-heading" className="text-base font-semibold text-[#172B3A]">
            Braille Alphabet Reference (Grade 1)
          </h2>

          <div className="mt-4 grid grid-cols-5 gap-1.5 sm:grid-cols-7">
            {BRAILLE_ALPHABET.map((entry) => (
              <button
                key={entry.char}
                type="button"
                onClick={() => setSelectedAlpha(entry)}
                aria-label={`Braille letter ${entry.char}, ${formatDotsLabel(entry.dots)}`}
                className={`flex min-h-[50px] flex-col items-center justify-center rounded border px-2 py-1.5 transition-colors ${
                  selectedAlpha.char === entry.char
                    ? 'border-[#159A96] bg-[#245B85] text-[#FFFFFF]'
                    : 'border-[#E1E8ED] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
                }`}
              >
                <span className="text-lg leading-none" aria-hidden="true">
                  {entry.unicode}
                </span>
                <span className="mt-1 text-xs font-semibold">{entry.char}</span>
              </button>
            ))}
          </div>

          <div
            aria-live="polite"
            className="mt-4 flex items-center justify-between border-l-2 border-[#159A96] bg-[#DDF3F0] px-4 py-3"
          >
            <div>
              <p className="text-sm font-semibold text-[#0D6E6B]">
                Letter {selectedAlpha.char} &middot; {formatDotsLabel(selectedAlpha.dots)}
              </p>
              <p className="text-xs text-[#516170]">
                Unicode Braille pattern output for screen readers and Braille displays
              </p>
            </div>
            <span className="text-3xl font-semibold text-[#0D6E6B]" aria-hidden="true">
              {selectedAlpha.unicode}
            </span>
          </div>
        </section>

        {/* Braille Word Learning */}
        <section
          aria-labelledby="braille-word-heading"
          className="ab-card rounded-lg p-5 sm:p-6 lg:col-span-5"
        >
          <h2 id="braille-word-heading" className="text-base font-semibold text-[#172B3A]">
            Braille Word Learning
          </h2>
          <p className="mt-0.5 text-xs text-[#516170]">
            Select an essential healthcare word to inspect each letter&apos;s dot pattern.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {BRAILLE_WORDS.map((item) => (
              <button
                key={item.word}
                type="button"
                onClick={() => setSelectedWord(item)}
                className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selectedWord.word === item.word
                    ? 'border-[#159A96] bg-[#245B85] text-[#FFFFFF]'
                    : 'border-[#CBD6DF] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
                }`}
              >
                {item.word}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-md border border-[#E1E8ED] bg-[#F3F6F8] p-4">
            <p className="text-sm font-semibold text-[#0D6E6B]">
              {selectedWord.word} —{' '}
              <span className="font-normal text-[#516170]">{selectedWord.meaning}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {wordBreakdown.map((letter, idx) => (
                <div
                  key={`${letter.char}-${idx}`}
                  className="flex flex-col items-center rounded border border-[#E1E8ED] bg-[#FFFFFF] px-3 py-2"
                >
                  <span className="text-2xl text-[#0D6E6B]" aria-hidden="true">
                    {letter.unicode}
                  </span>
                  <span className="text-xs font-semibold text-[#172B3A]">{letter.char}</span>
                  <span className="text-[10px] text-[#516170]">{letter.dots.join(',')}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Emergency Messages, Partner Interface & Tactile Concepts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Predefined Emergency Messages */}
        <section aria-labelledby="deafblind-emergency-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[#9E2A22]" aria-hidden="true" />
            <h2 id="deafblind-emergency-heading" className="text-base font-semibold text-[#172B3A]">
              Predefined Emergency Messages
            </h2>
          </div>

          <div className="mt-4 space-y-2">
            {EMERGENCY_MESSAGES.map((msg) => (
              <button
                key={msg}
                type="button"
                onClick={() => setActiveEmergency(msg)}
                className={`w-full rounded-md border p-3 text-left text-xs font-medium transition-colors ${
                  activeEmergency === msg
                    ? 'border-[#9E2A22] bg-[#9E2A22] text-[#FFFFFF]'
                    : 'border-[#E8B8B4] bg-[#FDF0EF] text-[#172B3A] hover:bg-[#F9DFDD]'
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
              className="mt-3 border-l-4 border-[#9E2A22] bg-[#FDF0EF] px-3 py-2.5 text-xs font-semibold text-[#9E2A22]"
            >
              Active Alert Display: {activeEmergency}
            </div>
          )}
        </section>

        {/* Accessible Communication Partner Interface */}
        <section aria-labelledby="deafblind-partner-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <h2 id="deafblind-partner-heading" className="text-base font-semibold text-[#172B3A]">
            Communication Partner Interface
          </h2>
          <p className="mt-0.5 text-xs text-[#516170]">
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
            className="ab-input mt-3 w-full rounded-md p-3 text-sm"
          />

          <button
            type="button"
            onClick={() => setPartnerConfirmed(partnerMessage.trim())}
            className="ab-btn-primary mt-3 inline-flex min-h-[40px] w-full items-center justify-center rounded-md px-4 py-2 text-xs"
          >
            Publish to Accessible Output Region
          </button>

          {partnerConfirmed && (
            <div
              role="region"
              aria-label="Partner message output"
              aria-live="polite"
              className="mt-3 border-l-2 border-[#159A96] bg-[#DDF3F0] px-3 py-2.5 text-sm font-medium text-[#0D6E6B]"
            >
              {partnerConfirmed}
            </div>
          )}
        </section>

        {/* Customizable Vibration Settings */}
        <section aria-labelledby="deafblind-vibration-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <h2 id="deafblind-vibration-heading" className="text-base font-semibold text-[#172B3A]">
            Customizable Vibration Cue Settings
          </h2>
          <p className="mt-0.5 text-xs text-[#516170]">
            Configure simple alert cue preferences (for attention signaling alongside Braille/screen-reader tools).
          </p>

          <div className="mt-3 space-y-3">
            <div>
              <label htmlFor="vibration-pattern-select" className="block text-xs font-semibold text-[#172B3A]">
                Attention Cue Pattern
              </label>
              <select
                id="vibration-pattern-select"
                value={vibrationPattern}
                onChange={(e) => setVibrationPattern(e.target.value)}
                className="ab-input mt-1 w-full rounded-md px-3 py-2 text-sm font-medium"
              >
                <option value="short-pulse">Short Single Pulse (Attention)</option>
                <option value="double-tap">Double Pulse (Message Ready)</option>
                <option value="urgent-triple">Triple Pulse (Urgent Cue)</option>
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#172B3A]">Preferred Intensity</span>
              <div className="mt-1 inline-flex w-full rounded-md border border-[#CBD6DF] bg-[#F3F6F8] p-0.5">
                {['gentle', 'medium', 'strong'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setVibrationIntensity(level)}
                    className={`flex-1 rounded py-1.5 text-xs font-semibold capitalize transition-colors ${
                      vibrationIntensity === level
                        ? 'bg-[#245B85] text-[#FFFFFF]'
                        : 'text-[#516170] hover:text-[#172B3A]'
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
              className="ab-btn-soft inline-flex min-h-[40px] w-full items-center justify-center rounded-md px-4 py-2 text-xs"
            >
              Test Attention Cue
            </button>

            {vibrationNotice && (
              <p aria-live="polite" className="text-xs font-medium text-[#516170]">
                {vibrationNotice}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Tactile Communication Concepts */}
      <section aria-labelledby="tactile-concepts-heading" className="space-y-3">
        <div className="border-b border-[#E1E8ED] pb-2.5">
          <h2 id="tactile-concepts-heading" className="text-base font-semibold text-[#172B3A]">
            Tactile Communication Concepts
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[#E1E8ED] bg-[#E1E8ED] md:grid-cols-3">
          {TACTILE_CONCEPTS.map((concept) => (
            <article key={concept.title} className="bg-[#FFFFFF] p-5">
              <h3 className="text-sm font-semibold text-[#0D6E6B]">{concept.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#516170]">{concept.detail}</p>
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
