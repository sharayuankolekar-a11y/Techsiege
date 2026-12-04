import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

export function KnowledgeQuizSection({
  quizzes,
  activeQuiz,
  quizLoading,
  quizAnswers,
  setQuizAnswers,
  quizSubmitting,
  quizResult,
  quizError,
  onStartQuiz,
  onSubmitQuiz,
  onRetryQuiz,
  lessons,
  practiceLessonId,
  setPracticeLessonId,
  practiceTopic,
  setPracticeTopic,
  practiceCount,
  setPracticeCount,
  practiceLoading,
  practiceError,
  practiceData,
  practiceSelections,
  setPracticeSelections,
  onGeneratePractice,
}) {
  const answeredCount = activeQuiz
    ? activeQuiz.questions.filter((q) => quizAnswers[q.id]).length
    : 0;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <section className="space-y-4 lg:col-span-7" aria-labelledby="quizzes-heading">
        <div className="ab-card rounded-xl p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 id="quizzes-heading" className="text-lg font-bold text-[#172B3A]">
                Knowledge Quizzes
              </h2>
              <p className="mt-1 text-sm text-[#516170]">
                Non-diagnostic readiness checks graded directly on the backend.
              </p>
            </div>
            {activeQuiz && (
              <span className="rounded-md bg-[#E8EEF3] px-2.5 py-1 text-xs font-semibold text-[#245B85]">
                {answeredCount} of {activeQuiz.questions.length} answered
              </span>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {quizzes.map((q) => {
              const active = activeQuiz?.id === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onStartQuiz(q.id)}
                  className={`flex min-h-[82px] flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-[#159A96] bg-[#DDF3F0]'
                      : 'border-[#E1E8ED] bg-[#F3F6F8] hover:bg-[#E8EEF3]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-[#172B3A]">{q.title}</p>
                    {active && (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[#0D6E6B]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="mt-2 text-[11px] font-medium text-[#516170]">
                    {q.questionCount} questions &middot; {q.estimatedMinutes} min
                  </p>
                </button>
              );
            })}
          </div>

          {quizError && (
            <div
              className="mt-4 flex items-center gap-2 rounded-lg border border-[#E8B8B4] bg-[#FDF0EF] px-4 py-3 text-xs font-semibold text-[#9E2A22]"
              role="alert"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{quizError}</span>
            </div>
          )}

          {quizLoading ? (
            <div className="mt-6 flex items-center gap-2 text-sm text-[#516170]">
              <Loader2 className="h-4 w-4 animate-spin text-[#159A96]" aria-hidden="true" />
              <span>Loading quiz questions...</span>
            </div>
          ) : !activeQuiz ? (
            <p className="mt-6 border-t border-[#E1E8ED] pt-6 text-sm text-[#516170]">
              Choose one of the quiz modules above to begin.
            </p>
          ) : (
            <form onSubmit={onSubmitQuiz} className="mt-6 space-y-6 border-t border-[#E1E8ED] pt-5">
              <div>
                <h3 className="text-base font-bold text-[#172B3A]">{activeQuiz.title}</h3>
                <p className="mt-1 text-sm text-[#516170]">{activeQuiz.description}</p>
              </div>

              {activeQuiz.questions.map((question, qIndex) => (
                <fieldset
                  key={question.id}
                  className="space-y-2.5 border-t border-[#E1E8ED] pt-4"
                >
                  <legend className="text-sm font-semibold text-[#172B3A]">
                    Question {qIndex + 1} of {activeQuiz.questions.length}: {question.prompt}
                  </legend>
                  <div className="space-y-2 pt-1">
                    {question.options.map((opt) => {
                      const selected = quizAnswers[question.id] === opt.id;
                      return (
                        <label
                          key={opt.id}
                          className={`flex min-h-[46px] cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm transition-colors ${
                            selected
                              ? 'border-[#159A96] bg-[#DDF3F0] font-semibold text-[#172B3A]'
                              : 'border-[#E1E8ED] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name={`quiz-${activeQuiz.id}-${question.id}`}
                              value={opt.id}
                              checked={selected}
                              onChange={() =>
                                setQuizAnswers((prev) => ({
                                  ...prev,
                                  [question.id]: opt.id,
                                }))
                              }
                              className="h-4 w-4 accent-[#245B85]"
                            />
                            <span>{opt.text}</span>
                          </div>
                          {selected && (
                            <span className="shrink-0 rounded bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-semibold text-[#0D6E6B]">
                              Selected
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={quizSubmitting}
                  className="ab-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
                >
                  {quizSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{quizSubmitting ? 'Grading Quiz...' : 'Submit Quiz'}</span>
                </button>

                {Object.keys(quizAnswers).length > 0 && (
                  <button
                    type="button"
                    onClick={onRetryQuiz}
                    className="ab-btn-secondary inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Clear Answers</span>
                  </button>
                )}
              </div>
            </form>
          )}

          {quizResult && (
            <div
              aria-live="polite"
              className="mt-6 space-y-4 rounded-xl border border-[#159A96] bg-[#DDF3F0]/80 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-[#0D6E6B]" aria-hidden="true" />
                  <p className="text-lg font-bold text-[#172B3A]">
                    Score: {quizResult.score} / {quizResult.totalQuestions} ({quizResult.percentage}%)
                  </p>
                </div>
                <span className="rounded-md bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-[#0D6E6B]">
                  Saved to Progress Log
                </span>
              </div>

              <p className="text-sm text-[#172B3A]">{quizResult.feedback}</p>

              <div className="divide-y divide-[#A8DFD8] rounded-lg border border-[#A8DFD8] bg-[#FFFFFF] px-4">
                {quizResult.results.map((item, idx) => (
                  <div key={item.questionId} className="flex items-start gap-2.5 py-3 text-xs">
                    {item.isCorrect ? (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0D6E6B]"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5300]"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <span
                        className={`font-semibold ${
                          item.isCorrect ? 'text-[#0D6E6B]' : 'text-[#8A5300]'
                        }`}
                      >
                        Q{idx + 1}: {item.isCorrect ? 'Correct' : 'Needs Review'}
                      </span>
                      <p className="mt-0.5 leading-relaxed text-[#516170]">
                        {item.explanation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={onRetryQuiz}
                className="ab-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry This Quiz</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* AI Practice Generator */}
      <section className="lg:col-span-5" aria-labelledby="practice-heading">
        <div className="ab-card rounded-xl p-6">
          <h2 id="practice-heading" className="text-lg font-bold text-[#172B3A]">
            AI Practice Generator
          </h2>
          <p className="mt-1 text-sm text-[#516170]">
            Generate extra multiple-choice review questions via Groq AI.
          </p>

          <form onSubmit={onGeneratePractice} className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="practice-lesson-select"
                className="block text-xs font-semibold text-[#172B3A]"
              >
                Select Lesson
              </label>
              <select
                id="practice-lesson-select"
                value={practiceLessonId}
                onChange={(e) => setPracticeLessonId(e.target.value)}
                className="ab-input mt-1 w-full rounded-lg px-3 py-2 text-sm"
              >
                {lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="practice-custom-topic"
                className="block text-xs font-semibold text-[#172B3A]"
              >
                Or Custom Topic (Optional)
              </label>
              <input
                id="practice-custom-topic"
                type="text"
                value={practiceTopic}
                onChange={(e) => setPracticeTopic(e.target.value)}
                placeholder="e.g., Asking for pharmacy timing"
                className="ab-input mt-1 w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="practice-count"
                className="block text-xs font-semibold text-[#172B3A]"
              >
                Question Count
              </label>
              <select
                id="practice-count"
                value={practiceCount}
                onChange={(e) => setPracticeCount(Number(e.target.value))}
                className="ab-input mt-1 w-full rounded-lg px-3 py-2 text-sm"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} question{n > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={practiceLoading}
              className="ab-btn-primary inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60"
            >
              {practiceLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{practiceLoading ? 'Generating...' : 'Generate Practice'}</span>
            </button>
          </form>

          {practiceError && (
            <div
              className="mt-4 flex items-center gap-2 rounded-lg border border-[#E8B8B4] bg-[#FDF0EF] px-3.5 py-2.5 text-xs font-semibold text-[#9E2A22]"
              role="alert"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{practiceError}</span>
            </div>
          )}

          {practiceData?.questions?.length > 0 && (
            <div className="mt-5 space-y-4 border-t border-[#E1E8ED] pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6B]">
                {practiceData.topic}
              </p>
              {practiceData.questions.map((q, idx) => {
                const picked = practiceSelections[q.id];
                const answered = picked !== undefined;
                return (
                  <div
                    key={q.id}
                    className="space-y-2 border-b border-[#E1E8ED] pb-4 last:border-b-0"
                  >
                    <p className="text-sm font-semibold text-[#172B3A]">
                      {idx + 1}. {q.prompt}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => {
                        const isPicked = picked === optIdx;
                        const isCorrect = optIdx === q.correctIndex;
                        return (
                          <button
                            key={opt}
                            type="button"
                            aria-pressed={isPicked}
                            onClick={() =>
                              setPracticeSelections((prev) => ({
                                ...prev,
                                [q.id]: optIdx,
                              }))
                            }
                            className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                              !answered
                                ? 'border-[#E1E8ED] bg-[#F3F6F8] text-[#172B3A] hover:bg-[#E8EEF3]'
                                : isCorrect
                                  ? 'border-[#159A96] bg-[#DDF3F0] font-semibold text-[#0D6E6B]'
                                  : isPicked
                                    ? 'border-[#E8B8B4] bg-[#FDF0EF] text-[#9E2A22]'
                                    : 'border-[#E1E8ED] bg-[#F3F6F8] text-[#637381]'
                            }`}
                          >
                            <span>{opt}</span>
                            {answered && isCorrect && (
                              <span className="shrink-0 font-semibold text-[#0D6E6B]">
                                Correct
                              </span>
                            )}
                            {answered && isPicked && !isCorrect && (
                              <span className="shrink-0 font-semibold text-[#9E2A22]">
                                Selected
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {q.hint && <p className="text-xs text-[#516170]">Hint: {q.hint}</p>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
