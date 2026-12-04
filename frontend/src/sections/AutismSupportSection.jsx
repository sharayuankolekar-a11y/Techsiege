import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  Eye,
  HeartHandshake,
  Info,
  MessageSquare,
  Sliders,
  Smile,
  Sparkles,
  Users,
  Volume2,
} from 'lucide-react';
import { AiPlaceholderCard } from '../components/AiPlaceholderCard';
import { useAccessibility } from '../context/AccessibilityContext';
import { AUTISM_AI_CONTRACT } from '../services/ai/autismAiService';

const QUICK_COMMUNICATION_CARDS = [
  'I need a quiet space for a few minutes.',
  'Please give me extra time to respond.',
  'Can you write down the next steps clearly?',
  'Lights or sounds feel overwhelming right now.',
  'I prefer direct, literal instructions.',
  'I am ready to continue.',
];

const INITIAL_ROUTINE_STEPS = [
  { id: 'r1', time: 'Morning', label: 'Quiet check-in & sensory comfort check', done: false },
  { id: 'r2', time: 'Midday', label: 'Review appointment or daily step list', done: false },
  { id: 'r3', time: 'Afternoon', label: 'Scheduled sensory break (10 minutes)', done: false },
  { id: 'r4', time: 'Evening', label: 'Prepare checklist for tomorrow', done: false },
];

const EMOTION_STATES = [
  { id: 'calm', label: 'Calm / Regulated', note: 'Comfortable with current pace and surroundings.' },
  { id: 'overwhelmed', label: 'Sensory Overload', note: 'Need reduced noise, softer lighting, or a short pause.' },
  { id: 'uncertain', label: 'Uncertain / Need Clarity', note: 'Would appreciate step-by-step written explanation.' },
  { id: 'focused', label: 'Deeply Focused', note: 'Engaged in an interest or task; prefer gentle transitions.' },
];

const SOCIAL_SCRIPTS = [
  {
    title: 'Clinic Check-In Script',
    lines: [
      '“Hello, I have an appointment. I communicate best with clear written steps.”',
      '“Could you tell me how long the wait will be and where I should sit?”',
    ],
  },
  {
    title: 'Requesting a Sensory Break',
    lines: [
      '“I need a brief break in a quieter area before we continue.”',
      '“Please let me know before any sudden sounds or bright lights.”',
    ],
  },
];

const AUTISM_EXPERIENCES = [
  {
    id: 'sensory',
    title: 'Sensory Sensitivities',
    summary:
      'Sound levels, fluorescent lighting, textures, smells, or busy waiting rooms can feel either overwhelming (hypersensitive) or under-stimulating (hyposensitive).',
    supportIdea: 'Provide calm contrast, reduced motion, predictable lighting, and quiet-space options.',
  },
  {
    id: 'communication',
    title: 'Communication Differences',
    summary:
      'Some autistic people speak fluently, some use selective speech when stressed, and others prefer typing, AAC cards, or written exchanges.',
    supportIdea: 'Offer multi-modal text, visual card, and extra processing time without pressure.',
  },
  {
    id: 'repetitive',
    title: 'Repetitive Behaviors & Deep Interests',
    summary:
      'Stimming (self-regulatory movement or repetition) and focused interests often support comfort, focus, and emotional grounding.',
    supportIdea: 'Respect self-regulatory habits unless unsafe, and use clear structured layouts.',
  },
  {
    id: 'routine',
    title: 'Preference for Routine',
    summary:
      'Predictable sequences and advance notice of schedule changes help reduce uncertainty and cognitive load.',
    supportIdea: 'Display clear step-by-step routines and explain changes ahead of time.',
  },
  {
    id: 'social',
    title: 'Social Communication Differences',
    summary:
      'Direct, literal wording is often clearer than implied hints, idioms, or unspoken social expectations.',
    supportIdea: 'Use plain language, explicit expectations, and optional conversation scripts.',
  },
  {
    id: 'emotional',
    title: 'Emotional Regulation Challenges',
    summary:
      'Accumulated sensory or social stress can build toward shutdown or overwhelm, making calm check-ins and recovery space essential.',
    supportIdea: 'Provide low-friction emotional state cards and immediate pause options.',
  },
];

export function AutismSupportSection() {
  const {
    reducedMotion,
    setReducedMotion,
    highContrast,
    setHighContrast,
    ttsEnabled,
    setTtsEnabled,
    fontSize,
    setFontSize,
  } = useAccessibility();

  const [selectedMessage, setSelectedMessage] = useState('');
  const [routineSteps, setRoutineSteps] = useState(INITIAL_ROUTINE_STEPS);
  const [selectedEmotion, setSelectedEmotion] = useState(EMOTION_STATES[0]);

  const toggleRoutine = (id) => {
    setRoutineSteps((prev) =>
      prev.map((step) => (step.id === id ? { ...step, done: !step.done } : step))
    );
  };

  return (
    <div className="space-y-8">
      {/* Important Spectrum Notice */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 text-sm text-slate-800"
      >
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-indigo-700" aria-hidden="true" />
        <div>
          <p className="font-bold text-[#0F294A]">
            Autism Is a Spectrum — Individual Needs Vary Widely
          </p>
          <p className="mt-1 leading-relaxed text-slate-700">
            The support tools and experience guides below reflect common preferences shared by many autistic people. They are not universal traits and are never used to diagnose autism or label individuals.
          </p>
        </div>
      </div>

      {/* Core Support Categories Grid */}
      <section aria-labelledby="autism-tools-heading" className="space-y-6">
        <h2 id="autism-tools-heading" className="text-xl font-bold text-[#0F294A]">
          Support Categories &amp; Interactive Preferences
        </h2>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* 1. Communication Support */}
          <article className="ab-card rounded-2xl p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <MessageSquare className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Communication Support</h3>
                <p className="text-xs text-slate-500">Tap a calm visual phrase card to display clearly</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {QUICK_COMMUNICATION_CARDS.map((phrase) => {
                const active = selectedMessage === phrase;
                return (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => setSelectedMessage(phrase)}
                    className={`min-h-[48px] rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'border-[#0F294A] bg-[#0F294A] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {phrase}
                  </button>
                );
              })}
            </div>

            {selectedMessage && (
              <div
                aria-live="polite"
                className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-base font-semibold text-[#0F294A]"
              >
                Selected message: “{selectedMessage}”
              </div>
            )}
          </article>

          {/* 2. Sensory Preferences & 6. Personalized Accessibility */}
          <article className="ab-card rounded-2xl p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
                <Sliders className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Sensory &amp; Accessibility Preferences
                </h3>
                <p className="text-xs text-slate-500">
                  Adjust live environment settings across the platform
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-indigo-700" aria-hidden="true" />
                  <span className="text-sm font-semibold text-slate-800">Reduce Motion &amp; Animations</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={reducedMotion}
                  onClick={() => setReducedMotion((v) => !v)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    reducedMotion
                      ? 'bg-[#0F294A] text-white'
                      : 'border border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  {reducedMotion ? 'On' : 'Off'}
                </button>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Eye className="h-4 w-4 text-[#0D7A73]" aria-hidden="true" />
                  <span className="text-sm font-semibold text-slate-800">High Contrast Borders</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={highContrast}
                  onClick={() => setHighContrast((v) => !v)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    highContrast
                      ? 'bg-[#0F294A] text-white'
                      : 'border border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  {highContrast ? 'On' : 'Off'}
                </button>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Volume2 className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                  <span className="text-sm font-semibold text-slate-800">Audio Playback Controls</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={ttsEnabled}
                  onClick={() => setTtsEnabled((v) => !v)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    ttsEnabled
                      ? 'bg-[#0D7A73] text-white'
                      : 'border border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  {ttsEnabled ? 'Enabled' : 'Muted'}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <span className="text-sm font-semibold text-slate-800">Comfortable Text Scale</span>
                <div className="flex gap-1.5">
                  {['normal', 'large', 'xlarge'].map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setFontSize(size)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase ${
                        fontSize === size
                          ? 'bg-[#0F294A] text-white'
                          : 'border border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <Link
                to="/accessibility"
                className="text-xs font-semibold text-[#0D7A73] hover:underline"
              >
                Open full Accessibility Settings &rarr;
              </Link>
            </div>
          </article>

          {/* 3. Routine and Daily Activities */}
          <article className="ab-card rounded-2xl p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
                <CalendarClock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Routine &amp; Daily Activities</h3>
                <p className="text-xs text-slate-500">Predictable visual checklist for daily transitions</p>
              </div>
            </div>

            <ul className="mt-4 space-y-2.5">
              {routineSteps.map((step) => (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => toggleRoutine(step.id)}
                    aria-pressed={step.done}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                      step.done
                        ? 'border-teal-300 bg-teal-50/70 text-slate-700'
                        : 'border-slate-200 bg-white text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {step.time}
                      </span>
                      <span className={`text-sm font-semibold ${step.done ? 'line-through' : ''}`}>
                        {step.label}
                      </span>
                    </div>
                    <CheckCircle2
                      className={`h-5 w-5 shrink-0 ${
                        step.done ? 'text-[#0D7A73]' : 'text-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </article>

          {/* 4. Emotional Expression & 5. Social Interaction Support */}
          <article className="ab-card rounded-2xl p-6 shadow-xs space-y-5">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                  <Smile className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Emotional Expression Check-In</h3>
                  <p className="text-xs text-slate-500">Select how things feel right now</p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                {EMOTION_STATES.map((emotion) => {
                  const active = selectedEmotion.id === emotion.id;
                  return (
                    <button
                      key={emotion.id}
                      type="button"
                      onClick={() => setSelectedEmotion(emotion)}
                      className={`min-h-[46px] rounded-xl border px-3 py-2 text-left text-xs font-bold transition-colors ${
                        active
                          ? 'border-[#0F294A] bg-[#0F294A] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      {emotion.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                <strong className="font-semibold text-[#0F294A]">{selectedEmotion.label}:</strong>{' '}
                {selectedEmotion.note}
              </p>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-indigo-700" aria-hidden="true" />
                <h4 className="text-sm font-bold text-slate-900">Social Interaction Preparation Scripts</h4>
              </div>
              <div className="mt-3 space-y-2.5">
                {SOCIAL_SCRIPTS.map((script) => (
                  <div
                    key={script.title}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <p className="text-xs font-bold text-[#0F294A]">{script.title}</p>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                      {script.lines.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Common Autism-Related Experiences & Support Needs */}
      <section aria-labelledby="autism-experiences-heading" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <HeartHandshake className="h-5 w-5 text-indigo-700" aria-hidden="true" />
          <h2 id="autism-experiences-heading" className="text-xl font-bold text-[#0F294A]">
            Understanding Common Experiences &amp; Support Needs
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {AUTISM_EXPERIENCES.map((exp) => (
            <article key={exp.id} className="ab-card rounded-2xl p-5 shadow-xs">
              <h3 className="text-base font-bold text-[#0F294A]">{exp.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{exp.summary}</p>
              <p className="mt-3 rounded-xl bg-indigo-50/70 px-3 py-2 text-xs font-medium text-indigo-950">
                <strong className="font-bold">Support approach:</strong> {exp.supportIdea}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Phase 2 AI Architecture Placeholder */}
      <AiPlaceholderCard
        title="Autism Personalized Assistance"
        modulePath="frontend/src/services/ai/autismAiService.js"
        description="Modular architecture prepared for sensory-aware communication phrasing, custom visual schedules, and calm plain-language adaptation in Phase 2."
        plannedCapabilities={AUTISM_AI_CONTRACT.capabilities}
        safetyNote={AUTISM_AI_CONTRACT.disclaimer}
      />
    </div>
  );
}
