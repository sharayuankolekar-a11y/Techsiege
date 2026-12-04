import { useEffect, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  FolderKanban,
  ListChecks,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { AiPlaceholderCard } from '../components/AiPlaceholderCard';
import { ADHD_AI_CONTRACT } from '../services/ai/adhdAiService';

const INITIAL_TASKS = [
  { id: 't1', title: 'Review morning clinic checklist (2 mins)', priority: 'Now', done: false },
  { id: 't2', title: 'Set out water bottle & daily medications', priority: 'Now', done: true },
  { id: 't3', title: 'Reply to appointment confirmation message', priority: 'Next', done: false },
];

const TIME_BLOCKS = [
  { window: '09:00 – 09:25', focus: 'Single-task Focus Sprint', tag: 'High Focus' },
  { window: '09:25 – 09:35', focus: 'Stretch & Hydration Reset', tag: 'Break' },
  { window: '10:00 – 10:30', focus: 'Messages & Admin Wrap-up', tag: 'Light Admin' },
];

const INITIAL_REMINDERS = [
  { id: 'rem1', time: '08:30 AM', title: 'Morning medication & breakfast', acknowledged: false },
  { id: 'rem2', time: '01:00 PM', title: 'Midday hydration & movement check', acknowledged: false },
  { id: 'rem3', time: '06:00 PM', title: 'Prepare essentials for tomorrow', acknowledged: false },
];

const INITIAL_HABITS = [
  { id: 'h1', name: 'Drink water before noon', days: [true, true, false, false, false] },
  { id: 'h2', name: '15-min tidy / desk reset', days: [true, false, true, false, false] },
  { id: 'h3', name: 'Screen wind-down before bed', days: [false, true, false, false, false] },
];

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export function AdhdSupportSection() {
  // Focus timer (working 25-min / 15-min countdown)
  const [presetMinutes, setPresetMinutes] = useState(15);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Task manager
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('Now');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Reminders & habits
  const [reminders, setReminders] = useState(INITIAL_REMINDERS);
  const [habits, setHabits] = useState(INITIAL_HABITS);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const selectPreset = (mins) => {
    setTimerRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const formattedTime = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  const handleAddTask = (e) => {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    setTasks((prev) => [
      { id: `t-${Date.now()}`, title: trimmed, priority: newTaskPriority, done: false },
      ...prev,
    ]);
    setNewTaskText('');
  };

  const toggleTask = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleReminder = (id) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, acknowledged: !r.acknowledged } : r))
    );
  };

  const toggleHabitDay = (habitId, dayIndex) => {
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== habitId) return habit;
        const nextDays = [...habit.days];
        nextDays[dayIndex] = !nextDays[dayIndex];
        return { ...habit, days: nextDays };
      })
    );
  };

  const visibleTasks =
    priorityFilter === 'All'
      ? tasks
      : tasks.filter((t) => t.priority === priorityFilter);

  return (
    <div className="space-y-8">
      {/* Row 1: Focus & Concentration + Task Management */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 1. Focus and Concentration */}
        <section
          aria-labelledby="adhd-focus-heading"
          className="ab-card rounded-2xl p-6 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Target className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="adhd-focus-heading" className="text-lg font-bold text-[#0F294A]">
                Focus &amp; Concentration Timer
              </h2>
              <p className="text-xs text-slate-500">Short, low-friction focus sprints</p>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/60 p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
              {timerRunning ? 'Focus Session Active' : secondsLeft === 0 ? 'Session Complete' : 'Ready to Start'}
            </p>
            <p className="mt-2 font-mono text-4xl font-extrabold tracking-tight text-[#0F294A]">
              {formattedTime}
            </p>

            <div className="mt-4 flex justify-center gap-2">
              {[10, 15, 25].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => selectPreset(mins)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    presetMinutes === mins
                      ? 'bg-[#0F294A] text-white'
                      : 'border border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>

            <div className="mt-4 flex justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                disabled={secondsLeft === 0}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0D7A73] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0b655f] disabled:bg-slate-300"
              >
                {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{timerRunning ? 'Pause' : 'Start Focus'}</span>
              </button>

              <button
                type="button"
                onClick={() => selectPreset(presetMinutes)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </section>

        {/* 2. Task Management + 5. Organization */}
        <section
          aria-labelledby="adhd-tasks-heading"
          className="ab-card rounded-2xl p-6 shadow-xs lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
                <ListChecks className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="adhd-tasks-heading" className="text-lg font-bold text-[#0F294A]">
                  Task Management &amp; Organization
                </h2>
                <p className="text-xs text-slate-500">Group tasks into Now, Next, or Later buckets</p>
              </div>
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {['All', 'Now', 'Next', 'Later'].map((bucket) => (
                <button
                  key={bucket}
                  type="button"
                  onClick={() => setPriorityFilter(bucket)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    priorityFilter === bucket
                      ? 'bg-[#0F294A] text-white'
                      : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  {bucket}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddTask} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <label htmlFor="adhd-new-task" className="sr-only">
              Add a small task step
            </label>
            <input
              id="adhd-new-task"
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="Add one clear, small step..."
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F294A] focus:bg-white focus:outline-none"
            />
            <select
              aria-label="Priority bucket"
              value={newTaskPriority}
              onChange={(e) => setNewTaskPriority(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800"
            >
              <option value="Now">Now</option>
              <option value="Next">Next</option>
              <option value="Later">Later</option>
            </select>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173a66]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add</span>
            </button>
          </form>

          <ul className="mt-4 space-y-2">
            {visibleTasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  <CheckCircle2
                    className={`h-5 w-5 shrink-0 ${
                      task.done ? 'text-[#0D7A73]' : 'text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-sm font-medium ${
                      task.done ? 'text-slate-400 line-through' : 'text-slate-900'
                    }`}
                  >
                    {task.title}
                  </span>
                </button>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                    {task.priority}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    aria-label={`Delete task ${task.title}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Row 2: Time Management + Daily Reminders + Habit Tracking */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* 3. Time Management */}
        <section aria-labelledby="adhd-time-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Clock className="h-5 w-5 text-[#0F294A]" aria-hidden="true" />
            <h2 id="adhd-time-heading" className="text-base font-bold text-[#0F294A]">
              Time Management Blocks
            </h2>
          </div>
          <div className="mt-4 space-y-2.5">
            {TIME_BLOCKS.map((block) => (
              <div
                key={block.window}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#0D7A73]">
                    {block.window}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {block.tag}
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900">{block.focus}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Daily Reminders */}
        <section aria-labelledby="adhd-reminders-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-amber-600" aria-hidden="true" />
            <h2 id="adhd-reminders-heading" className="text-base font-bold text-[#0F294A]">
              Daily Reminders
            </h2>
          </div>
          <ul className="mt-4 space-y-2.5">
            {reminders.map((rem) => (
              <li key={rem.id}>
                <button
                  type="button"
                  onClick={() => toggleReminder(rem.id)}
                  className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3 text-left transition-colors ${
                    rem.acknowledged
                      ? 'border-teal-200 bg-teal-50/60'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold text-[#0284C7]">{rem.time}</span>
                    <p
                      className={`text-sm font-medium ${
                        rem.acknowledged ? 'text-slate-500 line-through' : 'text-slate-900'
                      }`}
                    >
                      {rem.title}
                    </p>
                  </div>
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      rem.acknowledged ? 'text-[#0D7A73]' : 'text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. Habit Tracking */}
        <section aria-labelledby="adhd-habits-heading" className="ab-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <FolderKanban className="h-5 w-5 text-[#0D7A73]" aria-hidden="true" />
            <h2 id="adhd-habits-heading" className="text-base font-bold text-[#0F294A]">
              Habit Tracking
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            {habits.map((habit) => (
              <div
                key={habit.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
              >
                <p className="text-sm font-semibold text-slate-900">{habit.name}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  {DAY_LABELS.map((day, idx) => {
                    const checked = habit.days[idx];
                    return (
                      <button
                        key={day}
                        type="button"
                        aria-pressed={checked}
                        aria-label={`${habit.name} on ${day}`}
                        onClick={() => toggleHabitDay(habit.id, idx)}
                        className={`flex-1 rounded-lg border py-1 text-[11px] font-bold transition-colors ${
                          checked
                            ? 'border-[#0D7A73] bg-[#0D7A73] text-white'
                            : 'border-slate-300 bg-white text-slate-600'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 7. Productivity Assistance Overview */}
      <section className="ab-card rounded-2xl p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-5 w-5 text-amber-600" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#0F294A]">
            Productivity Assistance Guidelines
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-900">Start With 2 Minutes</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Shrink overwhelming tasks into one physical action that takes two minutes or less.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-900">Externalize Memory</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Capture appointments, medications, and errands immediately in visible buckets instead of holding them in working memory.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-900">Transition Buffers</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Leave 5–10 minute buffer blocks between focus sprints and appointments.
            </p>
          </div>
        </div>
      </section>

      <AiPlaceholderCard
        title="ADHD Productivity Assistance"
        modulePath="frontend/src/services/ai/adhdAiService.js"
        description="Prepared UI and service contract for Phase 2 AI-powered step breakdown suggestions, personalized reminder pacing, and focus planning."
        plannedCapabilities={ADHD_AI_CONTRACT.capabilities}
        safetyNote={ADHD_AI_CONTRACT.disclaimer}
      />
    </div>
  );
}
