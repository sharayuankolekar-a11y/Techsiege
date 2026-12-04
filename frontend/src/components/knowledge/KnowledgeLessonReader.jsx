import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Hand,
  Hospital,
  Loader2,
  Sparkles,
  Volume2,
} from 'lucide-react';

export function KnowledgeLessonReader({
  selectedLesson,
  lessons,
  lessonDetailLoading,
  completedLessonIds,
  checkedMicroTasks,
  onToggleMicroTask,
  onSelectLesson,
  onMarkComplete,
  onSimplifyLesson,
  lessonSimplifying,
  lessonSimplification,
  lessonActionNotice,
  onStartQuiz,
  audioEnabled,
  speechSynthesis,
}) {
  const currentIndex = selectedLesson
    ? lessons.findIndex((item) => item.id === selectedLesson.id)
    : -1;
  const previousLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null;

  const isCompleted = selectedLesson ? completedLessonIds.has(selectedLesson.id) : false;
  const isIslLesson = selectedLesson?.category === 'isl-learning';

  return (
    <article className="ab-card rounded-xl p-6 sm:p-8">
      {lessonDetailLoading ? (
        <div className="flex items-center justify-center gap-2.5 py-14 text-sm font-medium text-[#516170]">
          <Loader2 className="h-4 w-4 animate-spin text-[#159A96]" aria-hidden="true" />
          <span>Loading lesson content...</span>
        </div>
      ) : !selectedLesson ? (
        <div className="py-12 text-center">
          <p className="text-sm font-medium text-[#516170]">
            Select a lesson from the syllabus list to begin reading.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Structured Module Header */}
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E1E8ED] pb-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#DDF3F0] px-2.5 py-1 text-xs font-semibold text-[#0D6E6B]">
                  {isIslLesson ? (
                    <Hand className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Hospital className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {isIslLesson ? 'Indian Sign Language' : 'Hospital Communication'}
                  </span>
                </span>

                {selectedLesson.estimatedMinutes && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#E1E8ED] bg-[#F3F6F8] px-2.5 py-1 text-xs font-medium text-[#516170]">
                    <Clock className="h-3.5 w-3.5 text-[#245B85]" aria-hidden="true" />
                    <span>{selectedLesson.estimatedMinutes} min</span>
                  </span>
                )}

                {selectedLesson.difficultyLevel && (
                  <span className="rounded-md border border-[#E1E8ED] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium capitalize text-[#516170]">
                    {selectedLesson.difficultyLevel}
                  </span>
                )}

                {isCompleted && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#A8DFD8] bg-[#DDF3F0] px-2.5 py-1 text-xs font-semibold text-[#0D6E6B]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Completed</span>
                  </span>
                )}
              </div>

              <h2 className="text-xl font-bold tracking-tight text-[#172B3A] sm:text-2xl">
                {selectedLesson.title}
              </h2>
            </div>

            <button
              type="button"
              disabled={!audioEnabled || !speechSynthesis.isSupported}
              onClick={() => {
                const text = `${selectedLesson.title}. ${selectedLesson.description} ${selectedLesson.learningInstructions.join(' ')}`;
                if (speechSynthesis.isSpeaking) {
                  speechSynthesis.stop();
                } else {
                  speechSynthesis.speak(text);
                }
              }}
              className="ab-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
            >
              <Volume2 className="h-4 w-4 text-[#159A96]" aria-hidden="true" />
              <span>{speechSynthesis.isSpeaking ? 'Stop Audio' : 'Listen Aloud'}</span>
            </button>
          </header>

          {/* Lesson Introduction */}
          <p className="max-w-3xl text-base leading-relaxed text-[#172B3A]">
            {selectedLesson.description}
          </p>

          {/* Visual Learning Priority Box for Sign-Language Modules */}
          {isIslLesson && (
            <section
              aria-label="Visual sign-language learning guidance"
              className="rounded-xl border border-[#A8DFD8] bg-[#F3F6F8] p-4 sm:p-5"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#142B4A] text-[#DDF3F0]"
                  >
                    <Hand className="h-5 w-5 text-[#159A96]" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6B]">
                      Visual Sign-Language Reference
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#172B3A]">
                      {selectedLesson.predictableStructure?.visualCue ||
                        'Use verified video demonstrations rather than static text alone so handshape, orientation, and facial expression stay accurate.'}
                    </p>
                    <p className="mt-1 text-xs text-[#637381]">
                      Official demonstrations are linked directly to the Government of India ISLRTC Dictionary so no sign motion is guessed or simulated.
                    </p>
                  </div>
                </div>

                {selectedLesson.sourceUrl && (
                  <a
                    href={selectedLesson.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ab-btn-primary inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
                  >
                    <span>Open ISLRTC Portal</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </section>
          )}

          {/* Predictable Autism-Friendly Structure */}
          {selectedLesson.activeSupportMode === 'autism-friendly' &&
            selectedLesson.predictableStructure && (
              <div className="grid grid-cols-1 divide-y divide-[#A8DFD8] overflow-hidden rounded-xl border border-[#A8DFD8] bg-[#DDF3F0]/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D6E6B]">
                    1. Clear Goal
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#172B3A]">
                    {selectedLesson.predictableStructure.goal}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D6E6B]">
                    2. Visual Cue
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#172B3A]">
                    {selectedLesson.predictableStructure.visualCue}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D6E6B]">
                    3. Sensory Note
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#172B3A]">
                    {selectedLesson.predictableStructure.sensoryTip}
                  </p>
                </div>
              </div>
            )}

          {/* Step-by-Step Content Sections */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#637381]">
              Step-by-Step Learning Guide
            </h3>
            <ol className="mt-3 space-y-2.5">
              {selectedLesson.learningInstructions.map((step, index) => (
                <li
                  key={step}
                  className="flex items-start gap-3.5 rounded-lg border border-[#E1E8ED] bg-[#F3F6F8]/65 px-4 py-3 text-sm text-[#172B3A]"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#E8EEF3] font-mono text-xs font-bold text-[#245B85]">
                    {index + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* ADHD Micro-Tasks */}
          {selectedLesson.activeSupportMode === 'adhd-friendly' &&
            selectedLesson.microTasks?.length > 0 && (
              <div className="rounded-xl border border-[#A8DFD8] bg-[#DDF3F0]/70 p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6B]">
                  Bite-Sized Focus Checklist
                </p>
                <div className="mt-3 space-y-2.5">
                  {selectedLesson.microTasks.map((task, idx) => {
                    const taskKey = `${selectedLesson.id}-${idx}`;
                    const checked = Boolean(checkedMicroTasks[taskKey]);
                    return (
                      <label
                        key={taskKey}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#E1E8ED] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#172B3A]"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleMicroTask(taskKey)}
                          className="h-4 w-4 accent-[#245B85]"
                        />
                        <span className={checked ? 'line-through text-[#637381]' : 'font-medium'}>
                          {task}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

          {/* Attribution Note */}
          <div className="border-l-2 border-[#245B85] bg-[#F3F6F8] px-4 py-3 text-xs text-[#516170]">
            <p className="font-semibold text-[#172B3A]">
              Source: {selectedLesson.attribution?.organization || 'Accessibility Bridge'}
            </p>
            {selectedLesson.attribution?.note && (
              <p className="mt-0.5 leading-relaxed">{selectedLesson.attribution.note}</p>
            )}
          </div>

          {/* AI Plain-Language Summary */}
          {lessonSimplification && (
            <div className="rounded-xl border border-[#A8DFD8] bg-[#DDF3F0] p-4 sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6B]">
                Plain-Language Summary (AI)
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#172B3A]">
                {lessonSimplification.simplifiedText}
              </p>
            </div>
          )}

          {/* Completion Feedback */}
          {lessonActionNotice && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-[#A8DFD8] bg-[#DDF3F0] px-4 py-2.5 text-xs font-semibold text-[#0D6E6B]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{lessonActionNotice}</span>
            </div>
          )}

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-3 border-t border-[#E1E8ED] pt-5">
            <button
              type="button"
              onClick={() => onMarkComplete(selectedLesson.id)}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                isCompleted ? 'ab-btn-soft' : 'ab-btn-primary'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{isCompleted ? 'Completed in Progress' : 'Mark Lesson Complete'}</span>
            </button>

            <button
              type="button"
              disabled={lessonSimplifying}
              onClick={() => onSimplifyLesson(selectedLesson)}
              className="ab-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4 text-[#159A96]" aria-hidden="true" />
              <span>{lessonSimplifying ? 'Simplifying...' : 'Explain Simply (AI)'}</span>
            </button>

            {selectedLesson.quizAvailable && selectedLesson.quizId && (
              <button
                type="button"
                onClick={() => onStartQuiz(selectedLesson.quizId)}
                className="ab-btn-soft inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold"
              >
                <span>Take Related Quiz</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Previous / Next Lesson Navigation */}
          {(previousLesson || nextLesson) && (
            <nav
              aria-label="Lesson sequence navigation"
              className="flex flex-col justify-between gap-3 border-t border-[#E1E8ED] pt-5 sm:flex-row sm:items-center"
            >
              {previousLesson ? (
                <button
                  type="button"
                  onClick={() => onSelectLesson(previousLesson.id)}
                  className="ab-btn-secondary inline-flex min-h-[42px] items-center gap-2 rounded-lg px-3.5 py-2 text-left text-xs font-semibold"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0 text-[#245B85]" aria-hidden="true" />
                  <span className="truncate">Previous: {previousLesson.title}</span>
                </button>
              ) : (
                <span />
              )}

              {nextLesson && (
                <button
                  type="button"
                  onClick={() => onSelectLesson(nextLesson.id)}
                  className="ab-btn-secondary inline-flex min-h-[42px] items-center justify-end gap-2 rounded-lg px-3.5 py-2 text-right text-xs font-semibold"
                >
                  <span className="truncate">Next: {nextLesson.title}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#159A96]" aria-hidden="true" />
                </button>
              )}
            </nav>
          )}
        </div>
      )}
    </article>
  );
}
