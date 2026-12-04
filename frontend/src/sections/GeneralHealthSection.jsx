import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { AiPlaceholderCard } from '../components/AiPlaceholderCard';
import { SupportNoticeBanner } from '../components/SupportNoticeBanner';
import { GENERAL_HEALTH_AI_CONTRACT } from '../services/ai/generalHealthAiService';

const COMMON_CONCERNS = [
  {
    id: 'cold',
    title: 'Cold',
    summary: 'Often involves nasal congestion, mild fatigue, sneezing, and a scratchy throat.',
    selfCare: 'Rest, stay hydrated with warm fluids, and monitor how symptoms progress over several days.',
  },
  {
    id: 'fever',
    title: 'Fever',
    summary: 'Elevated body temperature can accompany viral or bacterial illnesses as the body responds to infection.',
    selfCare: 'Record temperature readings and timing; seek care promptly if fever is very high, persistent, or paired with confusion.',
  },
  {
    id: 'cough',
    title: 'Cough',
    summary: 'May be dry or productive and can follow upper respiratory irritation or allergies.',
    selfCare: 'Track whether cough disturbs sleep or lasts beyond 2–3 weeks; seek urgent care for breathing difficulty.',
  },
  {
    id: 'headache',
    title: 'Headache',
    summary: 'Commonly linked to tension, dehydration, screen strain, sinus pressure, or lack of rest.',
    selfCare: 'Note onset, triggers, and visual changes; seek immediate care for sudden severe headache or neurological symptoms.',
  },
  {
    id: 'sore-throat',
    title: 'Sore Throat',
    summary: 'Throat discomfort or pain when swallowing, frequently seen with colds or dry air.',
    selfCare: 'Warm liquids and rest may soothe discomfort; consult a clinician if accompanied by high fever or difficulty swallowing.',
  },
  {
    id: 'body-pain',
    title: 'General Body Pain',
    summary: 'Muscle aches or generalized fatigue can occur with viral illness, overexertion, or poor sleep.',
    selfCare: 'Log affected areas and duration to share clear details during a medical visit.',
  },
];

const INITIAL_SYMPTOM_LOGS = [
  {
    id: 'sym1',
    category: 'Headache',
    severity: 'Mild',
    notes: 'Started this afternoon after long screen work',
    time: 'Logged today',
  },
];

const INITIAL_MED_REMINDERS = [
  { id: 'gm1', label: 'Evening Hydration & Scheduled Dose', time: '08:00 PM', done: false },
  { id: 'gm2', label: 'Morning Temperature Check', time: '08:00 AM', done: false },
];

export function GeneralHealthSection() {
  const [selectedConcern, setSelectedConcern] = useState(COMMON_CONCERNS[0]);
  const [symptomLogs, setSymptomLogs] = useState(INITIAL_SYMPTOM_LOGS);
  const [category, setCategory] = useState('Cold');
  const [severity, setSeverity] = useState('Mild');
  const [notes, setNotes] = useState('');
  const [medReminders, setMedReminders] = useState(INITIAL_MED_REMINDERS);

  const handleLogSymptom = (e) => {
    e.preventDefault();
    setSymptomLogs((prev) => [
      {
        id: `sym-${Date.now()}`,
        category,
        severity,
        notes: notes.trim() || 'Recorded in session',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev,
    ]);
    setNotes('');
  };

  const toggleReminder = (id) => {
    setMedReminders((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  return (
    <div className="space-y-8">
      {/* Important Non-Diagnostic Disclaimer */}
      <SupportNoticeBanner
        tone="info"
        title="General Health Information Only — Not a Confirmed Medical Diagnosis"
        description="Symptom logs and general health references help you organize observations before speaking with a clinician. Never treat symptom notes as a confirmed diagnosis."
      />

      {/* Common Health Concerns Categories */}
      <section aria-labelledby="common-concerns-heading" className="space-y-4">
        <div className="border-b border-[#E1E8ED] pb-2.5">
          <h2 id="common-concerns-heading" className="text-lg font-semibold text-[#172B3A]">
            Common Health Concerns &amp; Basic Information
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {COMMON_CONCERNS.map((item) => {
            const active = selectedConcern.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedConcern(item)}
                className={`flex min-h-[46px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-[#159A96] bg-[#245B85] text-[#FFFFFF]'
                    : 'border-[#E1E8ED] bg-[#FFFFFF] text-[#172B3A] hover:bg-[#E8EEF3]'
                }`}
              >
                <span>{item.title}</span>
                {active && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#DDF3F0]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <article className="ab-card rounded-lg p-5 sm:p-6">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#516170]">
            Basic Health Information
          </span>
          <h3 className="mt-1 text-lg font-semibold text-[#0D6E6B]">{selectedConcern.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#172B3A]">
            {selectedConcern.summary}
          </p>
          <p className="mt-4 border-l-2 border-[#159A96] bg-[#DDF3F0]/50 px-3.5 py-2.5 text-xs leading-relaxed text-[#172B3A]">
            <strong className="font-semibold text-[#0D6E6B]">General awareness:</strong>{' '}
            {selectedConcern.selfCare}
          </p>
        </article>
      </section>

      {/* Symptom Recording + Medication Reminders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="symptom-record-heading"
          className="ab-card rounded-lg p-5 sm:p-6 lg:col-span-7"
        >
          <h2 id="symptom-record-heading" className="text-base font-semibold text-[#172B3A]">
            Symptom Recording
          </h2>

          <form onSubmit={handleLogSymptom} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="sym-cat" className="block text-xs font-semibold text-[#172B3A]">
                Symptom Category
              </label>
              <select
                id="sym-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="ab-input mt-1 w-full rounded-md px-3 py-2 text-sm font-medium"
              >
                {COMMON_CONCERNS.map((c) => (
                  <option key={c.id} value={c.title}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sym-sev" className="block text-xs font-semibold text-[#172B3A]">
                Severity
              </label>
              <select
                id="sym-sev"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="ab-input mt-1 w-full rounded-md px-3 py-2 text-sm font-medium"
              >
                <option value="Mild">Mild</option>
                <option value="Moderate">Moderate</option>
                <option value="Severe">Severe</option>
              </select>
            </div>

            <div>
              <label htmlFor="sym-notes" className="block text-xs font-semibold text-[#172B3A]">
                Notes / Onset
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="sym-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Started today..."
                  className="ab-input w-full rounded-md px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="ab-btn-primary inline-flex shrink-0 items-center gap-1 rounded-md px-3.5 py-2 text-xs"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Save</span>
                </button>
              </div>
            </div>
          </form>

          <div className="mt-4 divide-y divide-[#E1E8ED] rounded-md border border-[#E1E8ED]">
            {symptomLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 bg-[#FFFFFF] px-4 py-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-[#0D6E6B]">{log.category}</span>
                  <span className="ml-2 rounded bg-[#DDF3F0] px-2 py-0.5 text-xs font-medium text-[#0D6E6B]">
                    {log.severity}
                  </span>
                  <p className="mt-0.5 text-xs text-[#516170]">{log.notes}</p>
                </div>
                <span className="text-xs font-medium text-[#637381]">{log.time}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Medication Reminders & When to Seek Medical Attention */}
        <div className="space-y-6 lg:col-span-5">
          <section className="ab-card rounded-lg p-5 sm:p-6">
            <h2 className="text-base font-semibold text-[#172B3A]">Medication Reminders</h2>
            <ul className="mt-4 divide-y divide-[#E1E8ED] rounded-md border border-[#E1E8ED]">
              {medReminders.map((rem) => (
                <li key={rem.id}>
                  <button
                    type="button"
                    aria-pressed={rem.done}
                    onClick={() => toggleReminder(rem.id)}
                    className={`flex w-full items-center justify-between px-3.5 py-3 text-left transition-colors ${
                      rem.done ? 'bg-[#DDF3F0]/60' : 'bg-[#FFFFFF] hover:bg-[#F3F6F8]'
                    }`}
                  >
                    <div>
                      <span className="text-xs font-semibold text-[#245B85]">{rem.time}</span>
                      <p
                        className={`text-sm font-medium ${
                          rem.done ? 'line-through text-[#516170]' : 'text-[#172B3A]'
                        }`}
                      >
                        {rem.label}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold">
                      <CheckCircle2
                        className={`h-4 w-4 ${rem.done ? 'text-[#0D6E6B]' : 'text-[#CBD6DF]'}`}
                        aria-hidden="true"
                      />
                      <span className={rem.done ? 'text-[#0D6E6B]' : 'text-[#637381]'}>
                        {rem.done ? 'Done' : 'Pending'}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-[#E6CFA0] border-l-4 border-l-[#8A5300] bg-[#FEF6E6] p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-[#8A5300]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-[#172B3A]">
                When to Seek Medical Attention
              </h2>
            </div>
            <ul className="mt-3 space-y-1.5 text-xs font-medium leading-relaxed text-[#516170]">
              <li>• Difficulty breathing, persistent chest pain, or confusion</li>
              <li>• High fever that persists or worsens rapidly</li>
              <li>• Severe headache, stiff neck, or inability to keep fluids down</li>
              <li>• Symptoms lasting longer than expected or steadily worsening</li>
            </ul>
          </section>
        </div>
      </div>

      <AiPlaceholderCard
        title="General Symptom Information Assistance"
        modulePath="frontend/src/services/ai/generalHealthAiService.js"
        description="Prepared architecture for Phase 2 structured symptom summaries and plain-language health reference assistance."
        plannedCapabilities={GENERAL_HEALTH_AI_CONTRACT.capabilities}
        safetyNote={GENERAL_HEALTH_AI_CONTRACT.disclaimer}
      />
    </div>
  );
}
