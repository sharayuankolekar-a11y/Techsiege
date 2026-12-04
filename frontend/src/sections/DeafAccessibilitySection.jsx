import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Hand,
  Send,
} from 'lucide-react';
import { AiPlaceholderCard } from '../components/AiPlaceholderCard';
import { SupportNoticeBanner } from '../components/SupportNoticeBanner';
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
  {
    id: 'info',
    label: 'General Attention Cue',
    detail: 'Calm sage visual banner for routine updates.',
    tone: 'border-l-4 border-[#159A96] border border-[#E1E8ED] bg-[#DDF3F0] text-[#172B3A]',
  },
  {
    id: 'turn',
    label: 'Your Turn / Counter Ready',
    detail: 'High-contrast notification banner for counter readiness.',
    tone: 'border-l-4 border-[#142B4A] border border-[#CBD6DF] bg-[#DDF3F0] text-[#0D6E6B]',
  },
  {
    id: 'urgent',
    label: 'Urgent Visual Alert',
    detail: 'Clear rose visual banner (no harsh flashing).',
    tone: 'border-l-4 border-[#9E2A22] border border-[#E8B8B4] bg-[#FDF0EF] text-[#172B3A]',
  },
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
      <SupportNoticeBanner
        tone="info"
        title="Visual-First Communication & Sign Language Reference"
        description="Use large-type phrase displays, live text exchange, flash-free visual alerts, and structured fingerspelling guides. For verified ISL video demonstrations, open the Knowledge Hub or official ISLRTC dictionary."
      />

      {/* Row 1: Visual Communication Board & Text-Based Communication */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section aria-labelledby="deaf-board-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <div>
            <h2 id="deaf-board-heading" className="text-base font-semibold text-[#172B3A]">
              Visual Communication Board
            </h2>
            <p className="mt-0.5 text-xs text-[#516170]">
              Tap any phrase to enlarge it for easy reading
            </p>
          </div>

          <div className="mt-4 rounded-md border-l-4 border-[#159A96] bg-[#DDF3F0] px-5 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#516170]">
              Active Visual Display
            </p>
            <p className="mt-1.5 text-xl font-semibold text-[#0D6E6B] sm:text-2xl">
              {activeVisualCard}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {VISUAL_BOARD_CARDS.map((card) => {
              const active = activeVisualCard === card;
              return (
                <button
                  key={card}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveVisualCard(card)}
                  className={`flex min-h-[46px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-left text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#159A96] bg-[#245B85] text-[#FFFFFF]'
                      : 'border-[#E1E8ED] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
                  }`}
                >
                  <span>{card}</span>
                  {active && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#DDF3F0]" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Text-Based Communication */}
        <section
          aria-labelledby="deaf-text-heading"
          className="ab-card flex flex-col justify-between rounded-lg p-5 sm:p-6"
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 id="deaf-text-heading" className="text-base font-semibold text-[#172B3A]">
                  Text-Based Communication
                </h2>
                <p className="mt-0.5 text-xs text-[#516170]">
                  Local text exchange pad for in-person conversations
                </p>
              </div>
              <Link
                to="/patient/dashboard"
                className="shrink-0 text-xs font-semibold text-[#245B85] hover:text-[#0D6E6B] hover:underline"
              >
                Open Live Bridge &rarr;
              </Link>
            </div>

            <div className="mt-4 max-h-56 divide-y divide-[#E1E8ED] overflow-y-auto rounded-md border border-[#E1E8ED] bg-[#F3F6F8]">
              {textMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`px-3.5 py-2.5 text-sm ${
                    msg.sender === 'You'
                      ? 'border-l-2 border-[#159A96] bg-[#DDF3F0]/60 text-[#172B3A]'
                      : 'bg-[#FFFFFF] text-[#172B3A]'
                  }`}
                >
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#516170]">
                    {msg.sender}
                  </span>
                  <span className="mt-0.5 block font-medium">{msg.text}</span>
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
              className="ab-input flex-1 rounded-md px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="ab-btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-4 py-2 text-sm"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Display</span>
            </button>
          </form>
        </section>
      </div>

      {/* Row 2: Live Captions Interface Placeholder & Visual Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section aria-labelledby="deaf-captions-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <div>
            <h2 id="deaf-captions-heading" className="text-base font-semibold text-[#172B3A]">
              Live Captions Interface
            </h2>
            <p className="mt-0.5 text-xs text-[#516170]">
              Dedicated caption viewport ready for Phase 2 real-time speech-to-text streaming
            </p>
          </div>

          <div className="mt-4 rounded-md border border-[#142B4A] bg-[#142B4A] p-5 text-[#FFFFFF]">
            <div className="flex items-center justify-between text-xs text-[#DDF3F0]">
              <span className="font-semibold uppercase tracking-wider">Caption Stream Container</span>
              <span className="rounded border border-[#E1E8ED]/30 bg-[#245B85] px-2 py-0.5 text-[11px] font-medium text-[#FFFFFF]">
                Phase 2 Ready
              </span>
            </div>
            <p className="mt-3 text-base font-medium leading-relaxed text-[#FFFFFF]">
              Live speech-to-text captions will appear here in large, high-contrast typography once the Phase 2 audio-captioning service is connected.
            </p>
          </div>
        </section>

        <section aria-labelledby="deaf-alerts-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <div>
            <h2 id="deaf-alerts-heading" className="text-base font-semibold text-[#172B3A]">
              Visual Alerts
            </h2>
            <p className="mt-0.5 text-xs text-[#516170]">
              High-visibility, flash-free visual alert banners instead of audio-only chimes
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {VISUAL_ALERTS.map((alert) => {
              const active = activeAlert.id === alert.id;
              return (
                <button
                  key={alert.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveAlert(alert)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#159A96] bg-[#245B85] text-[#FFFFFF]'
                      : 'border-[#CBD6DF] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
                  }`}
                >
                  {active && <CheckCircle2 className="h-3.5 w-3.5 text-[#DDF3F0]" aria-hidden="true" />}
                  <span>{alert.label}</span>
                </button>
              );
            })}
          </div>

          <div
            role="status"
            aria-live="polite"
            className={`mt-4 rounded-md px-4 py-3 ${activeAlert.tone}`}
          >
            <p className="text-sm font-semibold">{activeAlert.label}</p>
            <p className="mt-0.5 text-xs opacity-90">{activeAlert.detail}</p>
          </div>
        </section>
      </div>

      {/* Dedicated Sign Language Learning Interface */}
      <section aria-labelledby="sign-learning-heading" className="ab-card rounded-lg p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E1E8ED] pb-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="sign-learning-heading" className="text-lg font-bold text-[#172B3A]">
                Sign Language Learning Hub
              </h2>
              <Link
                to="/knowledge-hub"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D6E6B] hover:underline"
              >
                <Hand className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Full ISL Curriculum &rarr;</span>
              </Link>
            </div>
            <p className="mt-0.5 text-sm text-[#516170]">
              Structured beginner reference lessons for fingerspelling, numbers, greetings, everyday phrases, emergency signs, and short conversations.
            </p>
          </div>

          {/* Learning Progress */}
          <div className="min-w-[200px] border-l-2 border-[#159A96] pl-3.5">
            <div className="flex items-center justify-between gap-4 text-xs font-semibold text-[#0D6E6B]">
              <span>Practice Progress</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E1E8ED]">
              <div
                className="h-full rounded-full bg-[#159A96] transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-[#516170]">
              {completedModules.length} of {totalLearningModules} modules checked off
            </p>
          </div>
        </div>

        {/* Learning Category Tabs */}
        <div
          className="mt-1 flex gap-1 overflow-x-auto border-b border-[#E1E8ED]"
          role="tablist"
          aria-label="Sign language learning modules"
        >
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
              className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors ${
                signTab === tab.id
                  ? 'border-[#159A96] text-[#0D6E6B]'
                  : 'border-transparent text-[#516170] hover:text-[#172B3A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Module Content */}
        <div className="mt-5">
          {signTab === 'alphabet' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-9 lg:col-span-7">
                {SIGN_ALPHABET.map((item) => (
                  <button
                    key={item.symbol}
                    type="button"
                    onClick={() => setSelectedLetter(item)}
                    className={`min-h-[40px] rounded border text-sm font-semibold transition-colors ${
                      selectedLetter.symbol === item.symbol
                        ? 'border-[#159A96] bg-[#245B85] text-[#FFFFFF]'
                        : 'border-[#E1E8ED] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
                    }`}
                  >
                    {item.symbol}
                  </button>
                ))}
              </div>
              <div className="border-l-2 border-[#159A96] bg-[#DDF3F0]/60 p-5 lg:col-span-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#516170]">
                  Fingerspelling Guide
                </p>
                <p className="mt-1.5 text-4xl font-semibold text-[#0D6E6B]">
                  {selectedLetter.symbol}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#172B3A]">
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
                    className={`min-h-[44px] rounded border text-base font-semibold transition-colors ${
                      selectedNumber.number === item.number
                        ? 'border-[#159A96] bg-[#245B85] text-[#FFFFFF]'
                        : 'border-[#E1E8ED] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
                    }`}
                  >
                    {item.number}
                  </button>
                ))}
              </div>
              <div className="border-l-2 border-[#159A96] bg-[#DDF3F0]/60 p-5 lg:col-span-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#516170]">
                  Number Handshape Guide
                </p>
                <p className="mt-1.5 text-4xl font-semibold text-[#0D6E6B]">
                  {selectedNumber.number}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#172B3A]">
                  {selectedNumber.cue}
                </p>
              </div>
            </div>
          )}

          {(signTab === 'greetings' || signTab === 'phrases' || signTab === 'emergency') && (
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-md border border-[#E1E8ED] bg-[#E1E8ED] sm:grid-cols-2">
              {SIGN_LESSONS[signTab].map((lesson) => (
                <div
                  key={lesson.id}
                  className={`p-4 ${
                    signTab === 'emergency' ? 'bg-[#FDF0EF]' : 'bg-[#F3F6F8]'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#0D6E6B]">{lesson.phrase}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#516170]">
                    {lesson.motion}
                  </p>
                </div>
              ))}
            </div>
          )}

          {signTab === 'conversations' && (
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-md border border-[#E1E8ED] bg-[#E1E8ED] md:grid-cols-2">
              {SIGN_LESSONS.conversations.map((conv) => (
                <div key={conv.id} className="bg-[#F3F6F8] p-5">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#245B85]" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-[#0D6E6B]">{conv.title}</h3>
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-[#172B3A]">
                    {conv.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* Mark current module practiced */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E1E8ED] pt-4">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#516170]">
              <span>
                Note: Camera-based recognition is reserved for Phase 2; verify live sign videos via ISLRTC.
              </span>
              <a
                href="https://islrtc.nic.in"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#0D6E6B] hover:underline"
              >
                <span>ISLRTC Dictionary</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
            <button
              type="button"
              onClick={() => toggleModuleComplete(signTab)}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                completedModules.includes(signTab)
                  ? 'border-[#159A96] bg-[#245B85] text-[#FFFFFF]'
                  : 'border-[#CBD6DF] bg-[#FFFFFF] text-[#172B3A] hover:bg-[#E8EEF3]'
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
