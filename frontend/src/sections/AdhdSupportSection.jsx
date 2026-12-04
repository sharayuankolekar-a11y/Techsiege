import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { AiPlaceholderCard } from '../components/AiPlaceholderCard';
import { SupportNoticeBanner } from '../components/SupportNoticeBanner';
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
      <SupportNoticeBanner
        tone="info"
        title="Flexible Focus & Routine Tools — Not a Clinical Assessment"
        description="These optional timers, priority buckets, reminders, and habit trackers support everyday organization at your own pace. Nothing is timed with pressure or scored."
      />

      {/* Row 1: Focus & Concentration + Task Management */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 1. Focus and Concentration */}
        <section
          aria-labelledby="adhd-focus-heading"
          className="ab-card rounded-lg p-5 sm:p-6 lg:col-span-5"
        >
          <div>
            <h2 id="adhd-focus-heading" className="text-base font-semibold text-[#172B3A]">
              Focus &amp; Concentration Timer
            </h2>
            <p className="mt-0.5 text-xs text-[#516170]">Short, low-friction focus sprints</p>
          </div>

          <div className="mt-5 rounded-xl border border-[#284973] bg-[#142B4A] p-5 text-center text-[#FFFFFF]">
            <p
              aria-live="polite"
              className="text-[11px] font-semibold uppercase tracking-wider text-[#DDF3F0]"
            >
              {timerRunning
                ? 'Focus Session Active'
                : secondsLeft === 0
                  ? 'Session Complete'
                  : 'Ready to Start'}
            </p>
            <p className="mt-2 font-mono text-4xl font-bold tracking-tight text-[#FFFFFF]">
              {formattedTime}
            </p>

            <div className="mt-4 inline-flex rounded-md border border-[#2C4F7B] bg-[#1B365D] p-0.5">
              {[10, 15, 25].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  aria-pressed={presetMinutes === mins}
                  onClick={() => selectPreset(mins)}
                  className={`rounded px-3 py-1 text-xs font-semibold transition-colors ${
                    presetMinutes === mins
                      ? 'bg-[#159A96] text-[#FFFFFF]'
                      : 'text-[#C6D4E3] hover:text-[#FFFFFF]'
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>

            <div className="mt-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                disabled={secondsLeft === 0}
                className="ab-btn-teal inline-flex min-h-[42px] items-center gap-2 rounded-md px-5 py-2 text-sm disabled:opacity-50"
              >
                {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{timerRunning ? 'Pause' : 'Start Focus'}</span>
              </button>

              <button
                type="button"
                onClick={() => selectPreset(presetMinutes)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[#2C4F7B] bg-[#1B365D] px-4 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#245B85]"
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
          className="ab-card rounded-lg p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="adhd-tasks-heading" className="text-base font-semibold text-[#172B3A]">
                Task Management &amp; Organization
              </h2>
              <p className="mt-0.5 text-xs text-[#516170]">
                Group tasks into Now, Next, or Later buckets
              </p>
            </div>

            <div className="inline-flex rounded-md border border-[#CBD6DF] bg-[#F3F6F8] p-0.5">
              {['All', 'Now', 'Next', 'Later'].map((bucket) => (
                <button
                  key={bucket}
                  type="button"
                  aria-pressed={priorityFilter === bucket}
                  onClick={() => setPriorityFilter(bucket)}
                  className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                    priorityFilter === bucket
                      ? 'bg-[#245B85] text-[#FFFFFF]'
                      : 'text-[#516170] hover:text-[#172B3A]'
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
              className="ab-input flex-1 rounded-md px-3.5 py-2 text-sm"
            />
            <select
              aria-label="Priority bucket"
              value={newTaskPriority}
              onChange={(e) => setNewTaskPriority(e.target.value)}
              className="ab-input rounded-md px-3 py-2 text-sm font-medium"
            >
              <option value="Now">Now</option>
              <option value="Next">Next</option>
              <option value="Later">Later</option>
            </select>
            <button
              type="submit"
              className="ab-btn-primary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md px-4 py-2 text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add</span>
            </button>
          </form>

          {visibleTasks.length === 0 ? (
            <div className="mt-4 rounded-lg border border-[#E1E8ED] bg-[#F3F6F8] p-5 text-center text-xs text-[#516170]">
              No tasks in the &ldquo;{priorityFilter}&rdquo; bucket yet. Add one above or switch to All.
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#E1E8ED] rounded-lg border border-[#E1E8ED]">
              {visibleTasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-3 bg-[#FFFFFF] px-3.5 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      task.done ? 'text-[#245B85]' : 'text-[#CBD6DF]'
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-sm font-medium ${
                      task.done ? 'text-[#637381] line-through' : 'text-[#172B3A]'
                    }`}
                  >
                    {task.title}
                  </span>
                </button>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#DDF3F0] px-2 py-0.5 text-[11px] font-semibold text-[#0D6E6B]">
                    {task.priority}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    aria-label={`Delete task ${task.title}`}
                    className="rounded p-1.5 text-[#637381] hover:bg-[#FDF0EF] hover:text-[#9E2A22]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
            </ul>
          )}
        </section>
      </div>

      {/* Row 2: Time Management + Daily Reminders + Habit Tracking */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* 3. Time Management */}
        <section aria-labelledby="adhd-time-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <h2 id="adhd-time-heading" className="text-base font-semibold text-[#172B3A]">
            Time Management Blocks
          </h2>
          <div className="mt-4 divide-y divide-[#E1E8ED] border-t border-[#E1E8ED]">
            {TIME_BLOCKS.map((block) => (
              <div key={block.window} className="py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#0D6E6B]">
                    {block.window}
                  </span>
                  <span className="rounded bg-[#DDF3F0] px-2 py-0.5 text-[11px] font-medium text-[#516170]">
                    {block.tag}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-[#172B3A]">{block.focus}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Daily Reminders */}
        <section aria-labelledby="adhd-reminders-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <h2 id="adhd-reminders-heading" className="text-base font-semibold text-[#172B3A]">
            Daily Reminders
          </h2>
          <ul className="mt-4 divide-y divide-[#E1E8ED] rounded-md border border-[#E1E8ED]">
            {reminders.map((rem) => (
              <li key={rem.id}>
                <button
                  type="button"
                  aria-pressed={rem.acknowledged}
                  onClick={() => toggleReminder(rem.id)}
                  className={`flex w-full items-start justify-between gap-3 px-3 py-3 text-left transition-colors ${
                    rem.acknowledged
                      ? 'bg-[#DDF3F0]/60'
                      : 'bg-[#FFFFFF] hover:bg-[#F3F6F8]'
                  }`}
                >
                  <div>
                    <span className="text-xs font-semibold text-[#245B85]">{rem.time}</span>
                    <p
                      className={`text-sm font-medium ${
                        rem.acknowledged ? 'text-[#516170] line-through' : 'text-[#172B3A]'
                      }`}
                    >
                      {rem.title}
                    </p>
                  </div>
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      rem.acknowledged ? 'text-[#245B85]' : 'text-[#CBD6DF]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. Habit Tracking */}
        <section aria-labelledby="adhd-habits-heading" className="ab-card rounded-lg p-5 sm:p-6">
          <h2 id="adhd-habits-heading" className="text-base font-semibold text-[#172B3A]">
            Habit Tracking
          </h2>
          <div className="mt-4 divide-y divide-[#E1E8ED] border-t border-[#E1E8ED]">
            {habits.map((habit) => (
              <div key={habit.id} className="py-3">
                <p className="text-sm font-medium text-[#172B3A]">{habit.name}</p>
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
                        className={`flex-1 rounded border py-1 text-[11px] font-semibold transition-colors ${
                          checked
                            ? 'border-[#159A96] bg-[#245B85] text-[#FFFFFF]'
                            : 'border-[#CBD6DF] bg-[#F3F6F8] text-[#516170] hover:bg-[#E8EEF3]'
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
      <section className="space-y-3">
        <div className="border-b border-[#E1E8ED] pb-2.5">
          <h2 className="text-base font-semibold text-[#172B3A]">
            Productivity Assistance Guidelines
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[#E1E8ED] bg-[#E1E8ED] sm:grid-cols-3">
          <div className="bg-[#FFFFFF] p-5">
            <p className="text-sm font-semibold text-[#0D6E6B]">Start With 2 Minutes</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#516170]">
              Shrink overwhelming tasks into one physical action that takes two minutes or less.
            </p>
          </div>
          <div className="bg-[#FFFFFF] p-5">
            <p className="text-sm font-semibold text-[#0D6E6B]">Externalize Memory</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#516170]">
              Capture appointments, medications, and errands immediately in visible buckets instead of holding them in working memory.
            </p>
          </div>
          <div className="bg-[#FFFFFF] p-5">
            <p className="text-sm font-semibold text-[#0D6E6B]">Transition Buffers</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#516170]">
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
