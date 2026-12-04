import { useState } from 'react';
import {
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { AiPlaceholderCard } from '../components/AiPlaceholderCard';
import { SupportNoticeBanner } from '../components/SupportNoticeBanner';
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
  const [labError, setLabError] = useState('');

  const hydrationPercent = Math.min(100, Math.round((waterMl / dailyGoalMl) * 100));

  const toggleMed = (id) => {
    setMeds((prev) => prev.map((m) => (m.id === id ? { ...m, done: !m.done } : m)));
  };

  const handleAddLab = (e) => {
    e.preventDefault();
    if (!labMarker.trim() || !labValue.trim()) {
      setLabError('Please enter both a lab marker name and its recorded value.');
      return;
    }
    setLabError('');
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
      <SupportNoticeBanner
        tone="info"
        title="Informational Organization Only — Follow Your Nephrologist's Guidance"
        description="Fluid targets, diet limits, and lab interpretations vary greatly depending on kidney stage and individual care plans. This workspace does not provide personalized medical treatment or medication recommendations."
      />

      {/* Water Intake Tracking + Lab Report Management */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Water Intake Tracking */}
        <section
          aria-labelledby="kidney-water-heading"
          className="ab-card rounded-lg p-5 sm:p-6 lg:col-span-5"
        >
          <div>
            <h2 id="kidney-water-heading" className="text-base font-semibold text-[#172B3A]">
              Water Intake Tracking
            </h2>
            <p className="mt-0.5 text-xs text-[#516170]">
              Log daily intake against your clinician-advised target
            </p>
          </div>

          <div className="ab-panel-teal mt-4 rounded-lg p-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-3xl font-bold text-[#142B4A]">{waterMl} ml</span>
              <span className="text-xs font-semibold text-[#0D6E6B]">
                Sample Target: {dailyGoalMl} ml ({hydrationPercent}%)
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Daily water intake progress"
              aria-valuenow={hydrationPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#FFFFFF]"
            >
              <div
                className="h-full rounded-full bg-[#159A96] transition-all"
                style={{ width: `${hydrationPercent}%` }}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {[150, 250, 500].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setWaterMl((prev) => prev + amt)}
                  className="ab-btn-primary inline-flex min-h-[38px] items-center gap-1 rounded-md px-3 py-1.5 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{amt} ml</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setWaterMl(0)}
                className="ab-btn-secondary inline-flex min-h-[38px] items-center rounded-md px-3 py-1.5 text-xs"
              >
                Reset
              </button>
            </div>
          </div>
        </section>

        {/* Lab Report Management */}
        <section
          aria-labelledby="kidney-labs-heading"
          className="ab-card rounded-lg p-5 sm:p-6 lg:col-span-7"
        >
          <div>
            <h2 id="kidney-labs-heading" className="text-base font-semibold text-[#172B3A]">
              Lab Report Management
            </h2>
            <p className="mt-0.5 text-xs text-[#516170]">
              Keep personal copies of lab values organized for doctor visits
            </p>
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
              className="ab-input flex-1 rounded-md px-3.5 py-2 text-sm"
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
              className="ab-input w-full rounded-md px-3.5 py-2 text-sm sm:w-40"
            />
            <button
              type="submit"
              className="ab-btn-primary inline-flex min-h-[38px] items-center justify-center gap-1 rounded-md px-4 py-2 text-xs"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Entry</span>
            </button>
          </form>

          {labError && (
            <p role="alert" className="mt-2.5 text-xs font-semibold text-[#9E2A22]">
              {labError}
            </p>
          )}

          <div className="mt-4 divide-y divide-[#E1E8ED] rounded-md border border-[#E1E8ED]">
            {labs.map((lab) => (
              <div
                key={lab.id}
                className="flex items-center justify-between bg-[#FFFFFF] px-4 py-2.5 text-sm"
              >
                <div>
                  <span className="font-semibold text-[#0D6E6B]">{lab.marker}</span>
                  <span className="ml-2 text-xs text-[#637381]">({lab.date})</span>
                </div>
                <span className="rounded bg-[#DDF3F0] px-2.5 py-0.5 text-xs font-semibold text-[#0D6E6B]">
                  {lab.value}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Medication Reminders, Appointment Tracking & Health History */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <section className="ab-card rounded-lg p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#172B3A]">Medication Reminders</h2>
          <ul className="mt-4 divide-y divide-[#E1E8ED] rounded-md border border-[#E1E8ED]">
            {meds.map((med) => (
              <li key={med.id}>
                <button
                  type="button"
                  aria-pressed={med.done}
                  onClick={() => toggleMed(med.id)}
                  className={`flex w-full items-start justify-between gap-2 px-3.5 py-3 text-left transition-colors ${
                    med.done ? 'bg-[#DDF3F0]/60' : 'bg-[#FFFFFF] hover:bg-[#F3F6F8]'
                  }`}
                >
                  <div>
                    <span className="text-xs font-semibold text-[#245B85]">{med.time}</span>
                    <p
                      className={`text-sm font-medium ${
                        med.done ? 'line-through text-[#516170]' : 'text-[#172B3A]'
                      }`}
                    >
                      {med.name}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold">
                    <CheckCircle2
                      className={`h-4 w-4 ${med.done ? 'text-[#0D6E6B]' : 'text-[#CBD6DF]'}`}
                      aria-hidden="true"
                    />
                    <span className={med.done ? 'text-[#0D6E6B]' : 'text-[#637381]'}>
                      {med.done ? 'Done' : 'Pending'}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="ab-card rounded-lg p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#172B3A]">Appointment Tracking</h2>
          <div className="mt-4 divide-y divide-[#E1E8ED] border-t border-[#E1E8ED] text-sm">
            <div className="py-3">
              <p className="font-semibold text-[#172B3A]">Nephrology Consultation</p>
              <p className="mt-0.5 text-xs text-[#516170]">
                Bring updated blood pressure &amp; fluid log
              </p>
            </div>
            <div className="py-3">
              <p className="font-semibold text-[#172B3A]">Renal Function Lab Panel</p>
              <p className="mt-0.5 text-xs text-[#516170]">
                Fasting instructions per clinic guidance
              </p>
            </div>
          </div>
        </section>

        <section className="ab-card rounded-lg p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#172B3A]">Health History Interface</h2>
          <div className="mt-4 divide-y divide-[#E1E8ED] border-t border-[#E1E8ED] text-xs text-[#516170]">
            <div className="py-3">
              <p className="text-sm font-semibold text-[#172B3A]">Care Plan Summary</p>
              <p className="mt-0.5 leading-relaxed">
                Placeholder container for past visits, allergies, and clinician notes.
              </p>
            </div>
            <div className="py-3">
              <p className="text-sm font-semibold text-[#172B3A]">Baseline Measurements</p>
              <p className="mt-0.5 leading-relaxed">
                Store historical weight and blood pressure trends for reference.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Kidney Health Education & Diet/Nutrition */}
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[#E1E8ED] bg-[#E1E8ED] lg:grid-cols-2">
        <section className="bg-[#FFFFFF] p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#0D6E6B]">Kidney Health Education</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#516170]">
            Healthy kidneys filter waste, balance fluids and electrolytes, and help regulate blood pressure. Regular follow-ups with your primary care doctor or nephrologist help monitor trends over time.
          </p>
        </section>

        <section className="bg-[#FFFFFF] p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#0D6E6B]">Diet &amp; Nutrition Awareness</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#516170]">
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
