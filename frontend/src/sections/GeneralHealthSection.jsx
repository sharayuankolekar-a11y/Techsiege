import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPlus,
  Pill,
  Plus,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { AiPlaceholderCard } from '../components/AiPlaceholderCard';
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
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-sm text-slate-800"
      >
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
        <div>
          <p className="font-bold text-[#0F294A]">
            General Health Information Only — Not a Confirmed Medical Diagnosis
          </p>
          <p className="mt-1 leading-relaxed text-slate-700">
            Symptom logs and general health references help you organize observations before speaking with a clinician. Never treat symptom notes as a confirmed diagnosis.
          </p>
        </div>
      </div>

      {/* Common Health Concerns Categories */}
      <section aria-labelledby="common-concerns-heading" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Stethoscope className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <h2 id="common-concerns-heading" className="text-xl font-bold text-[#0F294A]">
            Common Health Concerns &amp; Basic Information
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {COMMON_CONCERNS.map((item) => {
            const active = selectedConcern.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedConcern(item)}
                className={`min-h-[54px] rounded-2xl border px-4 py-3 text-sm font-bold transition-colors ${
                  active
                    ? 'border-[#0F294A] bg-[#0F294A] text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {item.title}
              </button>
            );
          })}
        </div>

        <article className="ab-card rounded-2xl p-6 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Basic Health Information
          </span>
          <h3 className="mt-1 text-xl font-bold text-[#0F294A]">{selectedConcern.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            {selectedConcern.summary}
          </p>
          <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 text-xs font-medium text-slate-800">
            <strong className="font-bold text-[#0F294A]">General awareness:</strong>{' '}
            {selectedConcern.selfCare}
          </p>
        </article>
      </section>

      {/* Symptom Recording + Medication Reminders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="symptom-record-heading"
          className="ab-card rounded-2xl p-6 shadow-xs lg:col-span-7"
        >
          <div className="flex items-center gap-2.5">
            <ClipboardPlus className="h-5 w-5 text-[#0D7A73]" aria-hidden="true" />
            <h2 id="symptom-record-heading" className="text-lg font-bold text-[#0F294A]">
              Symptom Recording
            </h2>
          </div>

          <form onSubmit={handleLogSymptom} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="sym-cat" className="block text-xs font-semibold text-slate-700">
                Symptom Category
              </label>
              <select
                id="sym-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
              >
                {COMMON_CONCERNS.map((c) => (
                  <option key={c.id} value={c.title}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sym-sev" className="block text-xs font-semibold text-slate-700">
                Severity
              </label>
              <select
                id="sym-sev"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
              >
                <option value="Mild">Mild</option>
                <option value="Moderate">Moderate</option>
                <option value="Severe">Severe</option>
              </select>
            </div>

            <div>
              <label htmlFor="sym-notes" className="block text-xs font-semibold text-slate-700">
                Notes / Onset
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="sym-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Started today..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#0D7A73] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0b655f]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Save</span>
                </button>
              </div>
            </div>
          </form>

          <div className="mt-4 space-y-2">
            {symptomLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
              >
                <div>
                  <span className="font-bold text-[#0F294A]">{log.category}</span>
                  <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {log.severity}
                  </span>
                  <p className="mt-0.5 text-xs text-slate-600">{log.notes}</p>
                </div>
                <span className="text-xs font-medium text-slate-500">{log.time}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Medication Reminders & When to Seek Medical Attention */}
        <div className="space-y-6 lg:col-span-5">
          <section className="ab-card rounded-2xl p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <Pill className="h-5 w-5 text-[#0F294A]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#0F294A]">Medication Reminders</h2>
            </div>
            <ul className="mt-4 space-y-2">
              {medReminders.map((rem) => (
                <li key={rem.id}>
                  <button
                    type="button"
                    onClick={() => toggleReminder(rem.id)}
                    className={`flex w-full items-center justify-between rounded-xl border p-3 text-left ${
                      rem.done ? 'border-teal-200 bg-teal-50/60' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold text-[#0284C7]">{rem.time}</span>
                      <p className={`text-sm font-medium ${rem.done ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                        {rem.label}
                      </p>
                    </div>
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${rem.done ? 'text-[#0D7A73]' : 'text-slate-300'}`}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-amber-300 bg-amber-50/70 p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 text-amber-800" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#0F294A]">
                When to Seek Medical Attention
              </h2>
            </div>
            <ul className="mt-3 space-y-2 text-xs font-medium leading-relaxed text-slate-800">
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
