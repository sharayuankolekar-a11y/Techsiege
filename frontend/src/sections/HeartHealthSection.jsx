import { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Calendar,
  CheckCircle2,
  FileText,
  HeartPulse,
  Pill,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { AiPlaceholderCard } from '../components/AiPlaceholderCard';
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

  const [hrLogs, setHrLogs] = useState(INITIAL_HR_LOGS);
  const [bpm, setBpm] = useState('');
  const [hrContext, setHrContext] = useState('Resting');

  const [meds, setMeds] = useState(INITIAL_MEDICATIONS);

  const handleAddBp = (e) => {
    e.preventDefault();
    if (!systolic.trim() || !diastolic.trim()) return;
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
    if (!bpm.trim()) return;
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
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-5 text-sm text-slate-800"
      >
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
        <div>
          <p className="font-bold text-[#0F294A]">
            Personal Tracking &amp; Information Only — Not a Diagnostic Tool
          </p>
          <p className="mt-1 leading-relaxed text-slate-700">
            This section helps you organize blood pressure logs, heart rate entries, reminders, and educational notes. It does not provide medical diagnoses and cannot predict heart attacks or cardiac events.
          </p>
        </div>
      </div>

      {/* Blood Pressure & Heart Rate Tracking */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Blood Pressure Tracking */}
        <section aria-labelledby="bp-tracking-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
              <HeartPulse className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="bp-tracking-heading" className="text-lg font-bold text-[#0F294A]">
                Blood Pressure Tracking
              </h2>
              <p className="text-xs text-slate-500">Log systolic / diastolic (mmHg) readings for your records</p>
            </div>
          </div>

          <form onSubmit={handleAddBp} className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <div>
              <label htmlFor="bp-systolic" className="block text-xs font-semibold text-slate-700">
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
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="bp-diastolic" className="block text-xs font-semibold text-slate-700">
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
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="bp-note" className="block text-xs font-semibold text-slate-700">
                Context Note
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="bp-note"
                  type="text"
                  value={bpNote}
                  onChange={(e) => setBpNote(e.target.value)}
                  placeholder="Morning rest"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#0F294A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#173a66]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Log</span>
                </button>
              </div>
            </div>
          </form>

          <div className="mt-4 space-y-2">
            {bpLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
              >
                <div>
                  <span className="font-bold text-[#0F294A]">
                    {log.systolic}/{log.diastolic} mmHg
                  </span>
                  <span className="ml-2 text-xs text-slate-600">{log.note}</span>
                </div>
                <span className="text-xs font-medium text-slate-500">{log.date}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Heart Rate Tracking */}
        <section aria-labelledby="hr-tracking-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="hr-tracking-heading" className="text-lg font-bold text-[#0F294A]">
                Heart Rate Tracking
              </h2>
              <p className="text-xs text-slate-500">Record beats per minute (BPM) and activity context</p>
            </div>
          </div>

          <form onSubmit={handleAddHr} className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="hr-bpm" className="block text-xs font-semibold text-slate-700">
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
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="flex-1">
              <label htmlFor="hr-context" className="block text-xs font-semibold text-slate-700">
                Context
              </label>
              <select
                id="hr-context"
                value={hrContext}
                onChange={(e) => setHrContext(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
              >
                <option value="Resting">Resting</option>
                <option value="After Walk">After Walk</option>
                <option value="Evening">Evening</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl bg-[#0D7A73] px-4 py-2 text-xs font-bold text-white hover:bg-[#0b655f]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Log BPM</span>
            </button>
          </form>

          <div className="mt-4 space-y-2">
            {hrLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
              >
                <div>
                  <span className="font-bold text-[#0D7A73]">{log.bpm} BPM</span>
                  <span className="ml-2 text-xs text-slate-600">{log.context}</span>
                </div>
                <span className="text-xs font-medium text-slate-500">{log.date}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Medication Reminders, Appointments & Health Record Management */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <section className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Pill className="h-5 w-5 text-rose-700" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#0F294A]">Medication Reminders</h2>
          </div>
          <ul className="mt-4 space-y-2.5">
            {meds.map((med) => (
              <li key={med.id}>
                <button
                  type="button"
                  onClick={() => toggleMed(med.id)}
                  className={`flex w-full items-start justify-between gap-2 rounded-xl border p-3 text-left ${
                    med.taken ? 'border-teal-200 bg-teal-50/60' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold text-[#0284C7]">{med.time}</span>
                    <p className={`text-sm font-medium ${med.taken ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                      {med.name}
                    </p>
                  </div>
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${med.taken ? 'text-[#0D7A73]' : 'text-slate-300'}`}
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
            <h2 className="text-base font-bold text-[#0F294A]">Appointment Reminders</h2>
          </div>
          <div className="mt-4 space-y-2.5">
            {APPOINTMENTS.map((appt) => (
              <div key={appt.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-sm font-bold text-slate-900">{appt.title}</p>
                <p className="mt-1 text-xs font-semibold text-[#0D7A73]">{appt.date}</p>
                <p className="mt-0.5 text-xs text-slate-600">{appt.location}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-[#0D7A73]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#0F294A]">Health Record Management</h2>
          </div>
          <div className="mt-4 space-y-2.5">
            {HEALTH_RECORDS.map((rec) => (
              <div key={rec.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {rec.category}
                </span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">{rec.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">{rec.updated}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Heart Health Information, Lifestyle & Emergency Guidance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="ab-card rounded-2xl p-6 shadow-xs">
          <h2 className="text-lg font-bold text-[#0F294A]">
            Heart Health &amp; Lifestyle Wellness Education
          </h2>
          <div className="mt-4 space-y-3 text-sm text-slate-700">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="font-bold text-slate-900">Consistent Blood Pressure Habits</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Rest quietly for 5 minutes with feet flat on the floor before taking a reading, and keep a consistent time of day for comparisons.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="font-bold text-slate-900">Balanced Daily Movement &amp; Nutrition</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Discuss gentle physical activity goals, sodium moderation, and sleep routines with your healthcare team.
              </p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="heart-emergency-heading"
          className="rounded-2xl border-2 border-rose-300 bg-rose-50/60 p-6 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <AlertOctagon className="h-5 w-5 text-rose-700" aria-hidden="true" />
            <h2 id="heart-emergency-heading" className="text-lg font-bold text-rose-950">
              Emergency Guidance — When to Seek Immediate Care
            </h2>
          </div>
          <p className="mt-2 text-xs font-medium text-rose-900">
            Call local emergency medical services immediately if you or someone nearby experiences:
          </p>
          <ul className="mt-3 space-y-2 text-sm font-semibold text-rose-950">
            {EMERGENCY_SIGNS.map((sign) => (
              <li key={sign} className="rounded-xl border border-rose-200 bg-white px-3.5 py-2.5">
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
