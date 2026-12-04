import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BellRing,
  BookOpen,
  Captions,
  CheckCircle2,
  Hand,
  MessageSquareText,
  Send,
} from 'lucide-react';
import { AiPlaceholderCard } from '../components/AiPlaceholderCard';
import { DEAF_AI_CONTRACT } from '../services/ai/deafAiService';
import { SIGN_LANGUAGE_AI_CONTRACT } from '../services/ai/signLanguageAiService';
import {
  SIGN_ALPHABET,
  SIGN_LESSONS,
  SIGN_NUMBERS,
} from '../utils/signLanguageData';

const VISUAL_BOARD_CARDS = [
  'Please face me when speaking.',
  'Please write your instructions down.',
  'I use sign language.',
  'Can you show me on the screen?',
  'I need a sign language interpreter.',
  'Thank you, I understand clearly.',
];

const VISUAL_ALERTS = [
  { id: 'info', label: 'General Attention Cue', detail: 'Calm teal visual banner for routine updates.', tone: 'border-teal-300 bg-teal-50 text-teal-950' },
  { id: 'turn', label: 'Your Turn / Counter Ready', detail: 'High-contrast sky notification banner.', tone: 'border-sky-300 bg-sky-50 text-[#0F294A]' },
  { id: 'urgent', label: 'Urgent Visual Alert', detail: 'Clear amber/rose visual banner (no harsh flashing).', tone: 'border-rose-300 bg-rose-50 text-rose-950' },
];

export function DeafAccessibilitySection() {
  const [activeVisualCard, setActiveVisualCard] = useState(VISUAL_BOARD_CARDS[0]);
  const [textMessages, setTextMessages] = useState([
    { id: 1, sender: 'Staff', text: 'Welcome! You can read replies here or use the visual board.' },
  ]);
  const [draftText, setDraftText] = useState('');
  const [activeAlert, setActiveAlert] = useState(VISUAL_ALERTS[0]);

  // Sign language learning state
  const [signTab, setSignTab] = useState('alphabet');
  const [selectedLetter, setSelectedLetter] = useState(SIGN_ALPHABET[0]);
  const [selectedNumber, setSelectedNumber] = useState(SIGN_NUMBERS[1]);
  const [completedModules, setCompletedModules] = useState(['alphabet']);

  const handleSendText = (e) => {
    e.preventDefault();
    if (!draftText.trim()) return;
    setTextMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: 'You', text: draftText.trim() },
    ]);
    setDraftText('');
  };

  const toggleModuleComplete = (moduleId) => {
    setCompletedModules((prev) =>
      prev.includes(moduleId) ? prev.filter((id) => id !== moduleId) : [...prev, moduleId]
    );
  };

  const totalLearningModules = 6;
  const progressPercent = Math.round((completedModules.length / totalLearningModules) * 100);

  return (
    <div className="space-y-8">
      {/* Row 1: Visual Communication Board & Text-Based Communication */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section aria-labelledby="deaf-board-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
              <MessageSquareText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="deaf-board-heading" className="text-lg font-bold text-[#0F294A]">
                Visual Communication Board
              </h2>
              <p className="text-xs text-slate-500">Tap any phrase to enlarge it for easy reading</p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border-2 border-[#0F294A] bg-sky-50/70 p-5 text-center">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Active Visual Display
            </p>
            <p className="mt-2 text-xl font-bold text-[#0F294A] sm:text-2xl">
              {activeVisualCard}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {VISUAL_BOARD_CARDS.map((card) => (
              <button
                key={card}
                type="button"
                onClick={() => setActiveVisualCard(card)}
                className={`min-h-[46px] rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                  activeVisualCard === card
                    ? 'border-[#0D7A73] bg-[#0D7A73] text-white'
                    : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {card}
              </button>
            ))}
          </div>
        </section>

        {/* Text-Based Communication */}
        <section aria-labelledby="deaf-text-heading" className="ab-card flex flex-col justify-between rounded-2xl p-6 shadow-xs">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 id="deaf-text-heading" className="text-lg font-bold text-[#0F294A]">
                  Text-Based Communication
                </h2>
                <p className="text-xs text-slate-500">Local text exchange pad for in-person conversations</p>
              </div>
              <Link
                to="/patient"
                className="text-xs font-bold text-[#0D7A73] hover:underline"
              >
                Open Live Bridge &rarr;
              </Link>
            </div>

            <div className="mt-4 max-h-52 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              {textMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl px-3.5 py-2.5 text-sm ${
                    msg.sender === 'You'
                      ? 'ml-6 bg-[#0F294A] text-white'
                      : 'mr-6 border border-slate-200 bg-white text-slate-900'
                  }`}
                >
                  <span className="block text-[10px] font-bold uppercase opacity-75">
                    {msg.sender}
                  </span>
                  <span className="font-medium">{msg.text}</span>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSendText} className="mt-4 flex gap-2">
            <label htmlFor="deaf-text-input" className="sr-only">
              Type a text message to display
            </label>
            <input
              id="deaf-text-input"
              type="text"
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="Type your message clearly..."
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F294A] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0D7A73] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b655f]"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Display</span>
            </button>
          </form>
        </section>
      </div>

      {/* Row 2: Live Captions Interface Placeholder & Visual Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section aria-labelledby="deaf-captions-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
              <Captions className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="deaf-captions-heading" className="text-lg font-bold text-[#0F294A]">
                Live Captions Interface
              </h2>
              <p className="text-xs text-slate-500">
                Dedicated caption viewport ready for Phase 2 real-time speech-to-text streaming
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-900 p-5 text-white">
            <div className="flex items-center justify-between text-xs text-sky-300">
              <span className="font-bold uppercase tracking-wider">Caption Stream Container</span>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 font-semibold">
                Phase 2 Ready
              </span>
            </div>
            <p className="mt-3 text-base font-medium leading-relaxed text-slate-100">
              Live speech-to-text captions will appear here in large, high-contrast typography once the Phase 2 audio-captioning service is connected.
            </p>
          </div>
        </section>

        <section aria-labelledby="deaf-alerts-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <BellRing className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="deaf-alerts-heading" className="text-lg font-bold text-[#0F294A]">
                Visual Alerts
              </h2>
              <p className="text-xs text-slate-500">
                High-visibility, flash-free visual alert banners instead of audio-only chimes
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {VISUAL_ALERTS.map((alert) => (
              <button
                key={alert.id}
                type="button"
                onClick={() => setActiveAlert(alert)}
                className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                  activeAlert.id === alert.id
                    ? 'border-[#0F294A] bg-[#0F294A] text-white'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {alert.label}
              </button>
            ))}
          </div>

          <div
            role="status"
            aria-live="polite"
            className={`mt-4 rounded-xl border-2 p-4 ${activeAlert.tone}`}
          >
            <p className="text-sm font-bold">{activeAlert.label}</p>
            <p className="mt-1 text-xs">{activeAlert.detail}</p>
          </div>
        </section>
      </div>

      {/* Dedicated Sign Language Learning Interface */}
      <section
        aria-labelledby="sign-learning-heading"
        className="ab-card rounded-2xl p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
              <Hand className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 id="sign-learning-heading" className="text-xl font-bold text-[#0F294A]">
                Sign Language Learning Hub
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Structured beginner reference lessons for fingerspelling, numbers, greetings, everyday phrases, emergency signs, and short conversations.
              </p>
            </div>
          </div>

          {/* Learning Progress */}
          <div className="min-w-[210px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center justify-between text-xs font-bold text-[#0F294A]">
              <span>Practice Progress</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-[#0D7A73] transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {completedModules.length} of {totalLearningModules} modules checked off
            </p>
          </div>
        </div>

        {/* Learning Category Tabs */}
        <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Sign language learning modules">
          {[
            { id: 'alphabet', label: 'Alphabet (A–Z)' },
            { id: 'numbers', label: 'Numbers (0–10)' },
            { id: 'greetings', label: 'Greetings' },
            { id: 'phrases', label: 'Everyday Phrases' },
            { id: 'emergency', label: 'Emergency Signs' },
            { id: 'conversations', label: 'Basic Conversations' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={signTab === tab.id}
              onClick={() => setSignTab(tab.id)}
              className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                signTab === tab.id
                  ? 'border-[#0F294A] bg-[#0F294A] text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Module Content */}
        <div className="mt-6">
          {signTab === 'alphabet' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="grid grid-cols-6 gap-2 sm:grid-cols-9 lg:col-span-7">
                {SIGN_ALPHABET.map((item) => (
                  <button
                    key={item.symbol}
                    type="button"
                    onClick={() => setSelectedLetter(item)}
                    className={`min-h-[44px] rounded-xl border text-sm font-bold transition-colors ${
                      selectedLetter.symbol === item.symbol
                        ? 'border-[#0D7A73] bg-[#0D7A73] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {item.symbol}
                  </button>
                ))}
              </div>
              <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-5 lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0D7A73]">
                  Fingerspelling Guide
                </p>
                <p className="mt-2 text-4xl font-extrabold text-[#0F294A]">
                  {selectedLetter.symbol}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {selectedLetter.handshape}
                </p>
              </div>
            </div>
          )}

          {signTab === 'numbers' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:col-span-7">
                {SIGN_NUMBERS.map((item) => (
                  <button
                    key={item.number}
                    type="button"
                    onClick={() => setSelectedNumber(item)}
                    className={`min-h-[48px] rounded-xl border text-base font-bold transition-colors ${
                      selectedNumber.number === item.number
                        ? 'border-[#0F294A] bg-[#0F294A] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {item.number}
                  </button>
                ))}
              </div>
              <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-5 lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                  Number Handshape Guide
                </p>
                <p className="mt-2 text-4xl font-extrabold text-[#0F294A]">
                  {selectedNumber.number}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {selectedNumber.cue}
                </p>
              </div>
            </div>
          )}

          {(signTab === 'greetings' || signTab === 'phrases' || signTab === 'emergency') && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SIGN_LESSONS[signTab].map((lesson) => (
                <div
                  key={lesson.id}
                  className={`rounded-2xl border p-4 ${
                    signTab === 'emergency'
                      ? 'border-rose-200 bg-rose-50/40'
                      : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <p className="text-base font-bold text-[#0F294A]">{lesson.phrase}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                    {lesson.motion}
                  </p>
                </div>
              ))}
            </div>
          )}

          {signTab === 'conversations' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {SIGN_LESSONS.conversations.map((conv) => (
                <div
                  key={conv.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#0D7A73]" aria-hidden="true" />
                    <h3 className="text-base font-bold text-[#0F294A]">{conv.title}</h3>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-slate-700">
                    {conv.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* Mark current module practiced */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <p className="text-xs text-slate-600">
              Note: Camera-based sign language recognition is reserved for Phase 2; no simulated recognition scores are displayed.
            </p>
            <button
              type="button"
              onClick={() => toggleModuleComplete(signTab)}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                completedModules.includes(signTab)
                  ? 'border-[#0D7A73] bg-[#0D7A73] text-white'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {completedModules.includes(signTab)
                  ? 'Module Marked Practiced'
                  : 'Mark Module Practiced'}
              </span>
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AiPlaceholderCard
          title="Deaf Communication Assistance"
          modulePath="frontend/src/services/ai/deafAiService.js"
          description="Prepared service contract for Phase 2 live captioning and visual dialogue assistance."
          plannedCapabilities={DEAF_AI_CONTRACT.capabilities}
          safetyNote={DEAF_AI_CONTRACT.disclaimer}
        />

        <AiPlaceholderCard
          title="Sign Language Learning & Recognition"
          modulePath="frontend/src/services/ai/signLanguageAiService.js"
          description="Prepared architecture for future AI sign language recognition and guided practice feedback."
          plannedCapabilities={SIGN_LANGUAGE_AI_CONTRACT.capabilities}
          safetyNote={SIGN_LANGUAGE_AI_CONTRACT.disclaimer}
        />
      </div>
    </div>
  );
}
