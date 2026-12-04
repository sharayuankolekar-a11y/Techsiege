import { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { AiPlaceholderCard } from '../components/AiPlaceholderCard';
import { SupportNoticeBanner } from '../components/SupportNoticeBanner';
import { HEART_HEALTH_AI_CONTRACT } from '../services/ai/heartHealthAiService';

const INITIAL_BP_LOGS = [
  { id: 'bp1', date: 'Today, 08:15 AM', systolic: '122', diastolic: '78', note: 'Resting morning reading' },
];

const INITIAL_HR_LOGS = [
  { id: 'hr1', date: 'Today, 08:20 AM', bpm: '72', context: 'Seated rest' },
];

const INITIAL_MEDICATIONS = [
  { id: 'm1', name: 'Prescribed Morning Heart Medication', time: '08:00 AM', taken: false },
  { id: 'm2', name: 'Evening Blood Pressure Check & Dose', time: '08:00 PM', taken: false },
];

const APPOINTMENTS = [
  { id: 'a1', title: 'Cardiology Follow-Up Visit', date: 'Upcoming · Check clinic portal', location: 'Outpatient Cardiology Clinic' },
  { id: 'a2', title: 'Routine Lipid & Blood Pressure Review', date: 'Scheduled · Bring logbook', location: 'Primary Care Center' },
];

const HEALTH_RECORDS = [
  { id: 'rec1', title: 'Baseline ECG Summary', category: 'Diagnostic Report', updated: 'Session placeholder record' },
  { id: 'rec2', title: 'Current Medication List', category: 'Medication Profile', updated: 'Ready for clinician review' },
];

const EMERGENCY_SIGNS = [
  'Chest pain, pressure, tightness, or discomfort lasting more than a few minutes',
  'Pain spreading to the jaw, neck, back, or one or both arms',
  'Sudden shortness of breath, cold sweats, dizziness, or fainting',
];

export function HeartHealthSection() {
  const [bpLogs, setBpLogs] = useState(INITIAL_BP_LOGS);
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [bpNote, setBpNote] = useState('');
  const [bpError, setBpError] = useState('');

  const [hrLogs, setHrLogs] = useState(INITIAL_HR_LOGS);
  const [bpm, setBpm] = useState('');
  const [hrContext, setHrContext] = useState('Resting');
  const [hrError, setHrError] = useState('');

  const [meds, setMeds] = useState(INITIAL_MEDICATIONS);

  const handleAddBp = (e) => {
    e.preventDefault();
    if (!systolic.trim() || !diastolic.trim()) {
      setBpError('Please enter both systolic and diastolic numbers before logging.');
      return;
    }
    setBpError('');
    setBpLogs((prev) => [
      {
        id: `bp-${Date.now()}`,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        systolic: systolic.trim(),
        diastolic: diastolic.trim(),
        note: bpNote.trim() || 'Recorded in session',
      },
      ...prev,
    ]);
    setSystolic('');
    setDiastolic('');
    setBpNote('');
  };

  const handleAddHr = (e) => {
    e.preventDefault();
    if (!bpm.trim()) {
      setHrError('Please enter a heart rate value (BPM) before logging.');
      return;
    }
    setHrError('');
    setHrLogs((prev) => [
      {
        id: `hr-${Date.now()}`,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        bpm: bpm.trim(),
        context: hrContext,
      },
      ...prev,
    ]);
    setBpm('');
  };

  const toggleMed = (id) => {
    setMeds((prev) => prev.map((m) => (m.id === id ? { ...m, taken: !m.taken } : m)));
  };

  return (
    <div className="space-y-8">
      {/* Important Clinical Disclaimer */}
      <SupportNoticeBanner
        tone="clinical"
        title="Personal Tracking & Information Only — Not a Diagnostic Tool"
        description="This section helps you organize blood pressure logs, heart rate entries, reminders, and educational notes. It does not provide medical diagnoses and cannot predict heart attacks or cardiac events."
      />

      {/* Blood Pressure & Heart Rate Tracking */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Blood Pressure Tracking */}
        <section aria-labelledby="bp-tracking-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <div>
            <h2 id="bp-tracking-heading" className="text-base font-semibold text-[#172B3A]">
              Blood Pressure Tracking
            </h2>
            <p className="mt-0.5 text-xs text-[#516170]">
              Log systolic / diastolic (mmHg) readings for your records
            </p>
          </div>

          <form onSubmit={handleAddBp} className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <div>
              <label htmlFor="bp-systolic" className="block text-xs font-semibold text-[#172B3A]">
                Systolic
              </label>
              <input
                id="bp-systolic"
                type="number"
                min="50"
                max="260"
                value={systolic}
                onChange={(e) => setSystolic(e.target.value)}
                placeholder="120"
                className="ab-input mt-1 w-full rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="bp-diastolic" className="block text-xs font-semibold text-[#172B3A]">
                Diastolic
              </label>
              <input
                id="bp-diastolic"
                type="number"
                min="30"
                max="160"
                value={diastolic}
                onChange={(e) => setDiastolic(e.target.value)}
                placeholder="80"
                className="ab-input mt-1 w-full rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="bp-note" className="block text-xs font-semibold text-[#172B3A]">
                Context Note
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="bp-note"
                  type="text"
                  value={bpNote}
                  onChange={(e) => setBpNote(e.target.value)}
                  placeholder="Morning rest"
                  className="ab-input w-full rounded-md px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="ab-btn-primary inline-flex shrink-0 items-center gap-1 rounded-md px-3.5 py-2 text-xs"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Log</span>
                </button>
              </div>
            </div>
          </form>

          {bpError && (
            <p role="alert" className="mt-2.5 text-xs font-semibold text-[#9E2A22]">
              {bpError}
            </p>
          )}

          <div className="mt-4 divide-y divide-[#E1E8ED] rounded-md border border-[#E1E8ED]">
            {bpLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between bg-[#FFFFFF] px-4 py-2.5 text-sm"
              >
                <div>
                  <span className="font-semibold text-[#0D6E6B]">
                    {log.systolic}/{log.diastolic} mmHg
                  </span>
                  <span className="ml-2 text-xs text-[#516170]">{log.note}</span>
                </div>
                <span className="text-xs font-medium text-[#637381]">{log.date}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Heart Rate Tracking */}
        <section aria-labelledby="hr-tracking-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <div>
            <h2 id="hr-tracking-heading" className="text-base font-semibold text-[#172B3A]">
              Heart Rate Tracking
            </h2>
            <p className="mt-0.5 text-xs text-[#516170]">
              Record beats per minute (BPM) and activity context
            </p>
          </div>

          <form
            onSubmit={handleAddHr}
            className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label htmlFor="hr-bpm" className="block text-xs font-semibold text-[#172B3A]">
                Heart Rate (BPM)
              </label>
              <input
                id="hr-bpm"
                type="number"
                min="30"
                max="240"
                value={bpm}
                onChange={(e) => setBpm(e.target.value)}
                placeholder="72"
                className="ab-input mt-1 w-full rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div className="flex-1">
              <label htmlFor="hr-context" className="block text-xs font-semibold text-[#172B3A]">
                Context
              </label>
              <select
                id="hr-context"
                value={hrContext}
                onChange={(e) => setHrContext(e.target.value)}
                className="ab-input mt-1 w-full rounded-md px-3 py-2 text-sm font-medium"
              >
                <option value="Resting">Resting</option>
                <option value="After Walk">After Walk</option>
                <option value="Evening">Evening</option>
              </select>
            </div>
            <button
              type="submit"
              className="ab-btn-primary inline-flex min-h-[38px] items-center justify-center gap-1 rounded-md px-4 py-2 text-xs"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Log BPM</span>
            </button>
          </form>

          {hrError && (
            <p role="alert" className="mt-2.5 text-xs font-semibold text-[#9E2A22]">
              {hrError}
            </p>
          )}

          <div className="mt-4 divide-y divide-[#E1E8ED] rounded-md border border-[#E1E8ED]">
            {hrLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between bg-[#FFFFFF] px-4 py-2.5 text-sm"
              >
                <div>
                  <span className="font-semibold text-[#0D6E6B]">{log.bpm} BPM</span>
                  <span className="ml-2 text-xs text-[#516170]">{log.context}</span>
                </div>
                <span className="text-xs font-medium text-[#637381]">{log.date}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Medication Reminders, Appointments & Health Record Management */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <section className="ab-card rounded-lg p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#172B3A]">Medication Reminders</h2>
          <ul className="mt-4 divide-y divide-[#E1E8ED] rounded-md border border-[#E1E8ED]">
            {meds.map((med) => (
              <li key={med.id}>
                <button
                  type="button"
                  aria-pressed={med.taken}
                  onClick={() => toggleMed(med.id)}
                  className={`flex w-full items-start justify-between gap-2 px-3.5 py-3 text-left transition-colors ${
                    med.taken ? 'bg-[#DDF3F0]/60' : 'bg-[#FFFFFF] hover:bg-[#F3F6F8]'
                  }`}
                >
                  <div>
                    <span className="text-xs font-semibold text-[#245B85]">{med.time}</span>
                    <p
                      className={`text-sm font-medium ${
                        med.taken ? 'line-through text-[#516170]' : 'text-[#172B3A]'
                      }`}
                    >
                      {med.name}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold">
                    <CheckCircle2
                      className={`h-4 w-4 ${med.taken ? 'text-[#0D6E6B]' : 'text-[#CBD6DF]'}`}
                      aria-hidden="true"
                    />
                    <span className={med.taken ? 'text-[#0D6E6B]' : 'text-[#637381]'}>
                      {med.taken ? 'Taken' : 'Pending'}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="ab-card rounded-lg p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#172B3A]">Appointment Reminders</h2>
          <div className="mt-4 divide-y divide-[#E1E8ED] border-t border-[#E1E8ED]">
            {APPOINTMENTS.map((appt) => (
              <div key={appt.id} className="py-3">
                <p className="text-sm font-semibold text-[#172B3A]">{appt.title}</p>
                <p className="mt-0.5 text-xs font-medium text-[#245B85]">{appt.date}</p>
                <p className="mt-0.5 text-xs text-[#516170]">{appt.location}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="ab-card rounded-lg p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#172B3A]">Health Record Management</h2>
          <div className="mt-4 divide-y divide-[#E1E8ED] border-t border-[#E1E8ED]">
            {HEALTH_RECORDS.map((rec) => (
              <div key={rec.id} className="py-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#637381]">
                  {rec.category}
                </span>
                <p className="mt-0.5 text-sm font-semibold text-[#172B3A]">{rec.title}</p>
                <p className="mt-0.5 text-xs text-[#516170]">{rec.updated}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Heart Health Information, Lifestyle & Emergency Guidance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="ab-card rounded-lg p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#172B3A]">
            Heart Health &amp; Lifestyle Wellness Education
          </h2>
          <div className="mt-4 divide-y divide-[#E1E8ED] border-t border-[#E1E8ED] text-sm">
            <div className="py-3.5">
              <p className="font-semibold text-[#0D6E6B]">Consistent Blood Pressure Habits</p>
              <p className="mt-1 text-xs leading-relaxed text-[#516170]">
                Rest quietly for 5 minutes with feet flat on the floor before taking a reading, and keep a consistent time of day for comparisons.
              </p>
            </div>
            <div className="py-3.5">
              <p className="font-semibold text-[#0D6E6B]">Balanced Daily Movement &amp; Nutrition</p>
              <p className="mt-1 text-xs leading-relaxed text-[#516170]">
                Discuss gentle physical activity goals, sodium moderation, and sleep routines with your healthcare team.
              </p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="heart-emergency-heading"
          className="rounded-lg border border-[#E8B8B4] border-l-4 border-l-[#9E2A22] bg-[#FDF0EF] p-5 sm:p-6"
        >
          <div className="flex items-center gap-2">
            <AlertOctagon className="h-4 w-4 text-[#9E2A22]" aria-hidden="true" />
            <h2 id="heart-emergency-heading" className="text-base font-semibold text-[#172B3A]">
              Emergency Guidance — When to Seek Immediate Care
            </h2>
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#9E2A22]">
            Call local emergency medical services immediately if you or someone nearby experiences:
          </p>
          <ul className="mt-3 divide-y divide-[#E8B8B4] rounded-md border border-[#E8B8B4] bg-[#FFFFFF] text-sm font-medium text-[#172B3A]">
            {EMERGENCY_SIGNS.map((sign) => (
              <li key={sign} className="px-3.5 py-2.5">
                {sign}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <AiPlaceholderCard
        title="Heart Health Data Analysis"
        modulePath="frontend/src/services/ai/heartHealthAiService.js"
        description="Modular architecture prepared for Phase 2 longitudinal log visualization and clinician-ready summary notes."
        plannedCapabilities={HEART_HEALTH_AI_CONTRACT.capabilities}
        safetyNote={HEART_HEALTH_AI_CONTRACT.disclaimer}
      />
    </div>
  );
}
