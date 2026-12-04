import { useState } from 'react';
import {
  Apple,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Droplets,
  FileSpreadsheet,
  Pill,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { AiPlaceholderCard } from '../components/AiPlaceholderCard';
import { KIDNEY_HEALTH_AI_CONTRACT } from '../services/ai/kidneyHealthAiService';

const INITIAL_KIDNEY_MEDS = [
  { id: 'km1', name: 'Morning Prescribed Schedule', time: '08:00 AM', done: false },
  { id: 'km2', name: 'Evening Prescribed Schedule', time: '08:00 PM', done: false },
];

const INITIAL_LABS = [
  { id: 'lab1', marker: 'eGFR (Reference Entry)', value: 'Placeholder', date: 'Latest checkup' },
  { id: 'lab2', marker: 'Serum Creatinine', value: 'Placeholder', date: 'Latest checkup' },
  { id: 'lab3', marker: 'Potassium', value: 'Placeholder', date: 'Latest checkup' },
];

export function KidneyHealthSection() {
  const [waterMl, setWaterMl] = useState(1000);
  const [dailyGoalMl] = useState(2000);
  const [meds, setMeds] = useState(INITIAL_KIDNEY_MEDS);
  const [labs, setLabs] = useState(INITIAL_LABS);
  const [labMarker, setLabMarker] = useState('');
  const [labValue, setLabValue] = useState('');

  const hydrationPercent = Math.min(100, Math.round((waterMl / dailyGoalMl) * 100));

  const toggleMed = (id) => {
    setMeds((prev) => prev.map((m) => (m.id === id ? { ...m, done: !m.done } : m)));
  };

  const handleAddLab = (e) => {
    e.preventDefault();
    if (!labMarker.trim() || !labValue.trim()) return;
    setLabs((prev) => [
      {
        id: `lab-${Date.now()}`,
        marker: labMarker.trim(),
        value: labValue.trim(),
        date: 'Logged today',
      },
      ...prev,
    ]);
    setLabMarker('');
    setLabValue('');
  };

  return (
    <div className="space-y-8">
      {/* Important Clinical Boundary Disclaimer */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-cyan-200 bg-cyan-50/70 p-5 text-sm text-slate-800"
      >
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-cyan-800" aria-hidden="true" />
        <div>
          <p className="font-bold text-[#0F294A]">
            Informational Organization Only — Follow Your Nephrologist&apos;s Guidance
          </p>
          <p className="mt-1 leading-relaxed text-slate-700">
            Fluid targets, diet limits, and lab interpretations vary greatly depending on kidney stage and individual care plans. This workspace does not provide personalized medical treatment or medication recommendations.
          </p>
        </div>
      </div>

      {/* Water Intake Tracking + Lab Report Management */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Water Intake Tracking */}
        <section
          aria-labelledby="kidney-water-heading"
          className="ab-card rounded-2xl p-6 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
              <Droplets className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="kidney-water-heading" className="text-lg font-bold text-[#0F294A]">
                Water Intake Tracking
              </h2>
              <p className="text-xs text-slate-500">
                Log daily intake against your clinician-advised target
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-cyan-200 bg-cyan-50/50 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-[#0F294A]">{waterMl} ml</span>
              <span className="text-xs font-bold text-cyan-800">
                Sample Target: {dailyGoalMl} ml ({hydrationPercent}%)
              </span>
            </div>

            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-[#0D7A73] transition-all"
                style={{ width: `${hydrationPercent}%` }}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {[150, 250, 500].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setWaterMl((prev) => prev + amt)}
                  className="inline-flex min-h-[42px] items-center gap-1 rounded-xl bg-[#0F294A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#173a66]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{amt} ml</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setWaterMl(0)}
                className="inline-flex min-h-[42px] items-center rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Reset
              </button>
            </div>
          </div>
        </section>

        {/* Lab Report Management */}
        <section
          aria-labelledby="kidney-labs-heading"
          className="ab-card rounded-2xl p-6 shadow-xs lg:col-span-7"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
              <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="kidney-labs-heading" className="text-lg font-bold text-[#0F294A]">
                Lab Report Management
              </h2>
              <p className="text-xs text-slate-500">
                Keep personal copies of lab values organized for doctor visits
              </p>
            </div>
          </div>

          <form onSubmit={handleAddLab} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <label htmlFor="lab-marker-input" className="sr-only">
              Lab marker name
            </label>
            <input
              id="lab-marker-input"
              type="text"
              value={labMarker}
              onChange={(e) => setLabMarker(e.target.value)}
              placeholder="Lab marker (e.g., eGFR, Creatinine)"
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900"
            />
            <label htmlFor="lab-value-input" className="sr-only">
              Recorded value
            </label>
            <input
              id="lab-value-input"
              type="text"
              value={labValue}
              onChange={(e) => setLabValue(e.target.value)}
              placeholder="Value & unit"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 sm:w-40"
            />
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl bg-[#0D7A73] px-4 py-2 text-xs font-bold text-white hover:bg-[#0b655f]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Entry</span>
            </button>
          </form>

          <div className="mt-4 space-y-2">
            {labs.map((lab) => (
              <div
                key={lab.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
              >
                <div>
                  <span className="font-bold text-[#0F294A]">{lab.marker}</span>
                  <span className="ml-2 text-xs text-slate-600">({lab.date})</span>
                </div>
                <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-800">
                  {lab.value}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Medication Reminders, Appointment Tracking & Health History */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <section className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Pill className="h-5 w-5 text-[#0D7A73]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#0F294A]">Medication Reminders</h2>
          </div>
          <ul className="mt-4 space-y-2.5">
            {meds.map((med) => (
              <li key={med.id}>
                <button
                  type="button"
                  onClick={() => toggleMed(med.id)}
                  className={`flex w-full items-start justify-between gap-2 rounded-xl border p-3 text-left ${
                    med.done ? 'border-teal-200 bg-teal-50/60' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold text-[#0284C7]">{med.time}</span>
                    <p className={`text-sm font-medium ${med.done ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                      {med.name}
                    </p>
                  </div>
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${med.done ? 'text-[#0D7A73]' : 'text-slate-300'}`}
                    aria-hidden="true"
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-5 w-5 text-[#0F294A]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#0F294A]">Appointment Tracking</h2>
          </div>
          <div className="mt-4 space-y-2.5 text-sm">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="font-bold text-slate-900">Nephrology Consultation</p>
              <p className="mt-1 text-xs text-slate-600">Bring updated blood pressure &amp; fluid log</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="font-bold text-slate-900">Renal Function Lab Panel</p>
              <p className="mt-1 text-xs text-slate-600">Fasting instructions per clinic guidance</p>
            </div>
          </div>
        </section>

        <section className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="h-5 w-5 text-cyan-700" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#0F294A]">Health History Interface</h2>
          </div>
          <div className="mt-4 space-y-2.5 text-xs text-slate-700">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="font-bold text-slate-900">Care Plan Summary</p>
              <p className="mt-1">Placeholder container for past visits, allergies, and clinician notes.</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="font-bold text-slate-900">Baseline Measurements</p>
              <p className="mt-1">Store historical weight and blood pressure trends for reference.</p>
            </div>
          </div>
        </section>
      </div>

      {/* Kidney Health Education & Diet/Nutrition */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="ab-card rounded-2xl p-6 shadow-xs">
          <h2 className="text-lg font-bold text-[#0F294A]">Kidney Health Education</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Healthy kidneys filter waste, balance fluids and electrolytes, and help regulate blood pressure. Regular follow-ups with your primary care doctor or nephrologist help monitor trends over time.
          </p>
        </section>

        <section className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Apple className="h-5 w-5 text-[#0D7A73]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#0F294A]">Diet &amp; Nutrition Awareness</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Renal nutrition plans commonly consider sodium, potassium, phosphorus, protein, and fluid balance. Always confirm your individual dietary targets with a registered renal dietitian or physician.
          </p>
        </section>
      </div>

      <AiPlaceholderCard
        title="Kidney Health Data Analysis"
        modulePath="frontend/src/services/ai/kidneyHealthAiService.js"
        description="Modular architecture prepared for Phase 2 lab report organization, hydration summaries, and plain-language glossary support."
        plannedCapabilities={KIDNEY_HEALTH_AI_CONTRACT.capabilities}
        safetyNote={KIDNEY_HEALTH_AI_CONTRACT.disclaimer}
      />
    </div>
  );
}
