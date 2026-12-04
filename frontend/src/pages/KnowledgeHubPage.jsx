import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  DoorOpen,
  ExternalLink,
  GlassWater,
  Hand,
  HeartPulse,
  HelpCircle,
  Hospital,
  Languages,
  LayoutGrid,
  LifeBuoy,
  Loader2,
  MessageSquare,
  PauseCircle,
  PhoneCall,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  Square,
  Stethoscope,
  Timer,
  Volume2,
} from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { useAccessibility } from '../context/AccessibilityContext';
import { LANGUAGE_OPTIONS } from '../data/communicationOptions';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import {
  askLearningAssistant,
  fetchCards,
  fetchCategories,
  fetchLessonById,
  fetchLessons,
  fetchPreferences,
  fetchProgress,
  fetchQuizById,
  fetchQuizzes,
  fetchResources,
  generatePracticeQuestions,
  getKnowledgeSessionId,
  saveLessonProgress,
  simplifyExistingAiText,
  simplifyKnowledgeText,
  submitQuizAnswers,
  updatePreferences,
} from '../services/knowledgeApi';

const ICON_MAP = {
  Hand,
  Hospital,
  LayoutGrid,
  Timer,
  Sparkles,
  LifeBuoy,
  HeartPulse,
  GlassWater,
  Stethoscope,
  PauseCircle,
  HelpCircle,
  RotateCcw,
  DoorOpen,
  AlertCircle,
  PhoneCall,
};

const TABS = [
  { id: 'overview', label: 'Dashboard', Icon: LayoutGrid },
  { id: 'lessons', label: 'ISL & Hospital Lessons', Icon: BookOpen },
  { id: 'cards', label: 'Visual Cards', Icon: MessageSquare },
  { id: 'quizzes', label: 'Quizzes & Practice', Icon: Award },
  { id: 'assistant', label: 'AI Assistant', Icon: Sparkles },
  { id: 'preferences', label: 'Progress & Preferences', Icon: SlidersHorizontal },
];

const SUPPORT_MODES = [
  { id: 'standard', label: 'Standard View', hint: 'Balanced layout' },
  { id: 'adhd-friendly', label: 'ADHD-Friendly', hint: 'Bite-sized & focus timer' },
  { id: 'autism-friendly', label: 'Autism-Friendly', hint: 'Predictable & sensory-calm' },
];

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function KnowledgeHubPage() {
  const {
    language: appLanguage,
    setLanguage: setAppLanguage,
    speechLocale,
    ttsEnabled,
    setTtsEnabled,
    setReducedMotion,
    setFontSize,
  } = useAccessibility();

  const sessionId = useMemo(() => getKnowledgeSessionId(), []);

  const [activeTab, setActiveTab] = useState('overview');
  const [supportMode, setSupportMode] = useState('standard');

  // Core data states
  const [categories, setCategories] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [cards, setCards] = useState([]);
  const [resources, setResources] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [progress, setProgress] = useState(null);
  const [preferences, setPreferences] = useState(null);

  // Loading & error states
  const [initialLoading, setInitialLoading] = useState(true);
  const [initialError, setInitialError] = useState('');
  const [lessonsLoading, setLessonsLoading] = useState(false);
  const [lessonDetailLoading, setLessonDetailLoading] = useState(false);
  const [lessonError, setLessonError] = useState('');
  const [lessonActionNotice, setLessonActionNotice] = useState('');
  const [lessonSimplification, setLessonSimplification] = useState(null);
  const [lessonSimplifying, setLessonSimplifying] = useState(false);

  // Lesson filters
  const [lessonCategoryFilter, setLessonCategoryFilter] = useState('all');
  const [lessonSearch, setLessonSearch] = useState('');
  const [checkedMicroTasks, setCheckedMicroTasks] = useState({});

  // Visual cards filters
  const [cardLanguage, setCardLanguage] = useState(appLanguage || 'en');
  const [cardCategoryFilter, setCardCategoryFilter] = useState('all');
  const [cardsLoading, setCardsLoading] = useState(false);
  const [cardsError, setCardsError] = useState('');

  // Quizzes state
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState(null);
  const [quizError, setQuizError] = useState('');

  // Practice generator state
  const [practiceLessonId, setPracticeLessonId] = useState('isl-help');
  const [practiceTopic, setPracticeTopic] = useState('');
  const [practiceCount, setPracticeCount] = useState(3);
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [practiceError, setPracticeError] = useState('');
  const [practiceData, setPracticeData] = useState(null);
  const [practiceSelections, setPracticeSelections] = useState({});

  // AI Assistant & Simplifier state
  const [askQuestion, setAskQuestion] = useState('');
  const [askTopic, setAskTopic] = useState('');
  const [askLanguage, setAskLanguage] = useState(appLanguage || 'en');
  const [askLoading, setAskLoading] = useState(false);
  const [askError, setAskError] = useState('');
  const [askResult, setAskResult] = useState(null);

  const [simplifyInput, setSimplifyInput] = useState('');
  const [simplifyLanguage, setSimplifyLanguage] = useState(appLanguage || 'en');
  const [simplifyEndpointMode, setSimplifyEndpointMode] = useState('knowledge');
  const [simplifyLoading, setSimplifyLoading] = useState(false);
  const [simplifyError, setSimplifyError] = useState('');
  const [simplifyResult, setSimplifyResult] = useState(null);

  // Preferences form state
  const [prefDraft, setPrefDraft] = useState(null);
  const [prefSaving, setPrefSaving] = useState(false);
  const [prefError, setPrefError] = useState('');
  const [prefSuccess, setPrefSuccess] = useState('');

  // Optional Focus Timer (ADHD-friendly support)
  const [timerPresetMinutes, setTimerPresetMinutes] = useState(5);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState(5 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [breakReminderVisible, setBreakReminderVisible] = useState(false);

  const audioEnabled = prefDraft ? prefDraft.audioEnabled : ttsEnabled;
  const activeLocale = useMemo(() => {
    const code = prefDraft?.preferredLanguage || appLanguage;
    const match = LANGUAGE_OPTIONS.find((item) => item.code === code);
    return match ? match.speechLocale : speechLocale;
  }, [appLanguage, prefDraft?.preferredLanguage, speechLocale]);

  const speechSynthesis = useSpeechSynthesis({
    enabled: audioEnabled,
    language: activeLocale,
  });

  // Apply backend preferences to global AccessibilityContext cleanly
  const syncPreferencesToAppContext = useCallback(
    (prefs) => {
      if (!prefs) return;
      if (typeof prefs.reducedMotion === 'boolean') {
        setReducedMotion(prefs.reducedMotion);
      }
      if (typeof prefs.largeText === 'boolean') {
        setFontSize(prefs.largeText ? 'large' : 'normal');
      }
      if (typeof prefs.audioEnabled === 'boolean') {
        setTtsEnabled(prefs.audioEnabled);
      }
      if (prefs.preferredLanguage) {
        setAppLanguage(prefs.preferredLanguage);
        setCardLanguage(prefs.preferredLanguage);
        setAskLanguage(prefs.preferredLanguage);
        setSimplifyLanguage(prefs.preferredLanguage);
      }
      if (prefs.preferredLearningPace === 'bite-sized' || prefs.focusMode) {
        setSupportMode('adhd-friendly');
      } else if (prefs.preferredLearningPace === 'step-by-step') {
        setSupportMode('autism-friendly');
      }
    },
    [setAppLanguage, setFontSize, setReducedMotion, setTtsEnabled]
  );

  const loadDashboardData = useCallback(async () => {
    setInitialLoading(true);
    setInitialError('');

    try {
      const [
        categoriesData,
        lessonsData,
        cardsData,
        resourcesData,
        quizzesData,
        progressData,
        prefsData,
      ] = await Promise.all([
        fetchCategories(),
        fetchLessons({ supportMode }),
        fetchCards({ language: appLanguage }),
        fetchResources(),
        fetchQuizzes(),
        fetchProgress(sessionId),
        fetchPreferences(sessionId),
      ]);

      setCategories(categoriesData);
      setLessons(lessonsData.lessons || []);
      setSelectedLesson((prev) => prev || lessonsData.lessons?.[0] || null);
      setCards(cardsData.cards || []);
      setResources(resourcesData);
      setQuizzes(quizzesData);
      setProgress(progressData);
      setPreferences(prefsData.preferences);
      setPrefDraft(prefsData.preferences);
      syncPreferencesToAppContext(prefsData.preferences);
    } catch (err) {
      setInitialError(err.message || 'Failed to load Knowledge Hub data.');
    } finally {
      setInitialLoading(false);
    }
  }, [appLanguage, sessionId, supportMode, syncPreferencesToAppContext]);

  useEffect(() => {
    loadDashboardData();
    // Load once on mount for the current session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Focus timer tick
  useEffect(() => {
    if (!timerRunning) return undefined;
    const interval = window.setInterval(() => {
      setTimerSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setBreakReminderVisible(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  // Reload lessons when category/search/supportMode changes
  const refreshLessons = useCallback(
    async (nextCategory = lessonCategoryFilter, nextSearch = lessonSearch, nextMode = supportMode) => {
      setLessonsLoading(true);
      setLessonError('');
      try {
        const data = await fetchLessons({
          category: nextCategory,
          search: nextSearch,
          supportMode: nextMode,
        });
        setLessons(data.lessons || []);
        if (selectedLesson) {
          const updatedSelected = (data.lessons || []).find(
            (item) => item.id === selectedLesson.id
          );
          if (updatedSelected) {
            setSelectedLesson(updatedSelected);
          } else {
            setSelectedLesson(data.lessons?.[0] || null);
          }
        } else {
          setSelectedLesson(data.lessons?.[0] || null);
        }
      } catch (err) {
        setLessonError(err.message || 'Could not load lessons.');
      } finally {
        setLessonsLoading(false);
      }
    },
    [lessonCategoryFilter, lessonSearch, selectedLesson, supportMode]
  );

  const handleSupportModeChange = async (nextMode) => {
    setSupportMode(nextMode);
    setLessonSimplification(null);
    await refreshLessons(lessonCategoryFilter, lessonSearch, nextMode);
  };

  const handleOpenLesson = async (lessonId) => {
    setLessonDetailLoading(true);
    setLessonError('');
    setLessonActionNotice('');
    setLessonSimplification(null);

    try {
      const lesson = await fetchLessonById(lessonId, { supportMode });
      setSelectedLesson(lesson);
    } catch (err) {
      setLessonError(err.message || 'Could not load lesson details.');
    } finally {
      setLessonDetailLoading(false);
    }
  };

  const handleMarkLessonComplete = async (lessonId) => {
    setLessonError('');
    setLessonActionNotice('');
    try {
      const updatedProgress = await saveLessonProgress({ lessonId, sessionId });
      setProgress(updatedProgress);
      setLessonActionNotice('Lesson marked as completed and saved to your progress.');
    } catch (err) {
      setLessonError(err.message || 'Failed to save lesson progress.');
    }
  };

  const handleSimplifyLesson = async (lesson) => {
    if (!lesson) return;
    setLessonSimplifying(true);
    setLessonError('');
    setLessonSimplification(null);
    try {
      const combinedText = `${lesson.title}. ${lesson.description} ${lesson.learningInstructions.join(' ')}`;
      const simplified = await simplifyKnowledgeText({
        text: combinedText,
        language: prefDraft?.preferredLanguage || appLanguage || 'en',
      });
      setLessonSimplification(simplified);
    } catch (err) {
      setLessonError(err.message || 'AI simplification failed.');
    } finally {
      setLessonSimplifying(false);
    }
  };

  const handleCardsLanguageChange = async (nextLang) => {
    setCardLanguage(nextLang);
    setCardsLoading(true);
    setCardsError('');
    try {
      const data = await fetchCards({
        category: cardCategoryFilter,
        language: nextLang,
      });
      setCards(data.cards || []);
    } catch (err) {
      setCardsError(err.message || 'Failed to load visual communication cards.');
    } finally {
      setCardsLoading(false);
    }
  };

  const handleCardsCategoryChange = async (nextCategory) => {
    setCardCategoryFilter(nextCategory);
    setCardsLoading(true);
    setCardsError('');
    try {
      const data = await fetchCards({
        category: nextCategory,
        language: cardLanguage,
      });
      setCards(data.cards || []);
    } catch (err) {
      setCardsError(err.message || 'Failed to filter visual cards.');
    } finally {
      setCardsLoading(false);
    }
  };

  const handleStartQuiz = async (quizId) => {
    setQuizLoading(true);
    setQuizError('');
    setQuizResult(null);
    setQuizAnswers({});
    try {
      const quiz = await fetchQuizById(quizId);
      setActiveQuiz(quiz);
      setActiveTab('quizzes');
    } catch (err) {
      setQuizError(err.message || 'Could not load quiz.');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSubmitQuiz = async (event) => {
    event.preventDefault();
    if (!activeQuiz) return;

    const answersPayload = activeQuiz.questions
      .filter((q) => quizAnswers[q.id])
      .map((q) => ({
        questionId: q.id,
        selectedOptionId: quizAnswers[q.id],
      }));

    if (answersPayload.length !== activeQuiz.questions.length) {
      setQuizError(
        `Please answer all ${activeQuiz.questions.length} questions before submitting.`
      );
      return;
    }

    setQuizSubmitting(true);
    setQuizError('');
    try {
      const result = await submitQuizAnswers(activeQuiz.id, {
        answers: answersPayload,
        sessionId,
      });
      setQuizResult(result);
      const latestProgress = await fetchProgress(sessionId);
      setProgress(latestProgress);
    } catch (err) {
      setQuizError(err.message || 'Could not submit quiz.');
    } finally {
      setQuizSubmitting(false);
    }
  };

  const handleGeneratePractice = async (event) => {
    event.preventDefault();
    setPracticeLoading(true);
    setPracticeError('');
    setPracticeData(null);
    setPracticeSelections({});

    try {
      const payload = practiceTopic.trim()
        ? {
            topic: practiceTopic.trim(),
            questionCount: Number(practiceCount),
            language: prefDraft?.preferredLanguage || appLanguage || 'en',
          }
        : {
            lessonId: practiceLessonId,
            questionCount: Number(practiceCount),
            language: prefDraft?.preferredLanguage || appLanguage || 'en',
          };

      const data = await generatePracticeQuestions(payload);
      setPracticeData(data);
    } catch (err) {
      setPracticeError(err.message || 'Could not generate practice questions.');
    } finally {
      setPracticeLoading(false);
    }
  };

  const handleAskSubmit = async (event) => {
    event.preventDefault();
    if (askQuestion.trim().length < 2) {
      setAskError('Please enter a question with at least 2 characters.');
      return;
    }

    setAskLoading(true);
    setAskError('');
    setAskResult(null);

    try {
      const data = await askLearningAssistant({
        question: askQuestion.trim(),
        topic: askTopic.trim(),
        language: askLanguage,
      });
      setAskResult(data);
    } catch (err) {
      setAskError(err.message || 'AI Learning Assistant could not respond.');
    } finally {
      setAskLoading(false);
    }
  };

  const handleSimplifySubmit = async (event) => {
    event.preventDefault();
    if (!simplifyInput.trim()) {
      setSimplifyError('Please enter text to simplify.');
      return;
    }

    setSimplifyLoading(true);
    setSimplifyError('');
    setSimplifyResult(null);

    try {
      if (simplifyEndpointMode === 'existing-ai') {
        const res = await simplifyExistingAiText({
          text: simplifyInput.trim(),
          language: simplifyLanguage,
        });
        setSimplifyResult({
          simplifiedText: res.simplifiedText,
          steps: [],
          source: res.source,
          model: res.model,
        });
      } else {
        const res = await simplifyKnowledgeText({
          text: simplifyInput.trim(),
          language: simplifyLanguage,
        });
        setSimplifyResult(res);
      }
    } catch (err) {
      setSimplifyError(err.message || 'Text simplification failed.');
    } finally {
      setSimplifyLoading(false);
    }
  };

  const handleSavePreferences = async (event) => {
    event.preventDefault();
    if (!prefDraft) return;

    setPrefSaving(true);
    setPrefError('');
    setPrefSuccess('');

    try {
      const saved = await updatePreferences({
        sessionId,
        ...prefDraft,
      });
      setPreferences(saved.preferences);
      setPrefDraft(saved.preferences);
      syncPreferencesToAppContext(saved.preferences);
      setPrefSuccess('Accessibility and learning preferences saved.');
    } catch (err) {
      setPrefError(err.message || 'Could not save preferences.');
    } finally {
      setPrefSaving(false);
    }
  };

  const applySupportPreset = (presetType) => {
    if (!prefDraft) return;
    setPrefSuccess('');
    setPrefError('');

    if (presetType === 'adhd') {
      setPrefDraft((prev) => ({
        ...prev,
        focusMode: true,
        simplifiedLanguage: true,
        preferredLearningPace: 'bite-sized',
      }));
    } else if (presetType === 'autism') {
      setPrefDraft((prev) => ({
        ...prev,
        reducedMotion: true,
        visualInstructions: true,
        simplifiedLanguage: true,
        preferredLearningPace: 'step-by-step',
      }));
    }
  };

  const completedLessonIds = useMemo(
    () => new Set((progress?.completedLessons || []).map((item) => item.lessonId)),
    [progress]
  );

  const cardCategories = useMemo(() => {
    const unique = new Set(cards.map((c) => c.category));
    return ['all', ...Array.from(unique)];
  }, [cards]);

  const progressPct = progress?.summary?.overallProgressPercentage ?? 0;
  const completedCount = progress?.summary?.completedLessonsCount ?? 0;
  const totalLessonsCount = progress?.summary?.totalLessonsCount ?? lessons.length;
  const showFocusTimer = supportMode === 'adhd-friendly' || Boolean(preferences?.focusMode);

  return (
    <MainLayout navVariant="landing">
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Hero / Progress Summary Header */}
        <section
          aria-labelledby="knowledge-hub-heading"
          className="ab-card rounded-2xl p-6 shadow-sm sm:p-7"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-[#0D7A73]">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Inclusive Learning &amp; Communication Resources
              </span>
              <h1
                id="knowledge-hub-heading"
                className="mt-3 text-2xl font-bold tracking-tight text-[#0F294A] sm:text-3xl"
              >
                Accessibility Bridge Knowledge Hub
              </h1>
              <p className="mt-2 text-base leading-relaxed text-slate-600">
                Learn Indian Sign Language (ISL) foundations, hospital communication steps,
                multilingual visual cards, and check your understanding at your own pace.
              </p>
            </div>

            {/* Support Mode Switcher */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Optional Learning Layout Mode
              </span>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Choose optional learning layout mode"
              >
                {SUPPORT_MODES.map((mode) => {
                  const active = supportMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => handleSupportModeChange(mode.id)}
                      aria-pressed={active}
                      className={`rounded-xl border px-3.5 py-2 text-left transition-colors ${
                        active
                          ? 'border-[#0F294A] bg-[#0F294A] text-white'
                          : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <span className="block text-xs font-bold">{mode.label}</span>
                      <span
                        className={`block text-[11px] ${
                          active ? 'text-sky-200' : 'text-slate-500'
                        }`}
                      >
                        {mode.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Progress Metrics */}
          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-500">
                <span>Lessons Completed</span>
                <CheckCircle2 className="h-4 w-4 text-[#0D7A73]" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#0F294A]">
                {completedCount} / {totalLessonsCount || '—'}
              </p>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#0D7A73]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-500">
                <span>Overall Progress</span>
                <Award className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#0D7A73]">{progressPct}%</p>
              <p className="mt-1 text-xs font-medium text-slate-600">
                Saved for this browser session
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-500">
                <span>Quiz Performance</span>
                <Sparkles className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#0F294A]">
                {progress?.summary?.quizAttemptsCount ?? 0} attempts
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">
                Average score: {progress?.summary?.averageQuizPercentage ?? 0}%
              </p>
            </div>
          </div>

          {/* Optional Focus Timer & Break Reminder (ADHD-friendly support) */}
          {showFocusTimer && (
            <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-teal-200 bg-teal-50/70 p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0D7A73] text-white">
                  <Timer className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#0F294A]">
                    Optional Focus Timer &middot; {formatTimer(timerSecondsLeft)}
                  </p>
                  <p className="text-xs text-slate-700">
                    Study one small activity at a time, then take a calm break.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[5, 10, 15].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setBreakReminderVisible(false);
                      setTimerPresetMinutes(mins);
                      setTimerSecondsLeft(mins * 60);
                    }}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                      timerPresetMinutes === mins
                        ? 'border-[#0F294A] bg-[#0F294A] text-white'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setBreakReminderVisible(false);
                    setTimerRunning((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D7A73] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0b655f]"
                >
                  {timerRunning ? (
                    <>
                      <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Start Focus</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {breakReminderVisible && (
            <div
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950"
              role="status"
            >
              <span>Focus session complete! Take a short stretch or water break before continuing.</span>
              <button
                type="button"
                onClick={() => {
                  setBreakReminderVisible(false);
                  setTimerSecondsLeft(timerPresetMinutes * 60);
                }}
                className="rounded-lg border border-amber-400 bg-white px-3 py-1 text-xs font-bold text-amber-950"
              >
                Dismiss
              </button>
            </div>
          )}
        </section>

        {/* Global Error / Loading States */}
        {initialError && (
          <div
            className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-5 text-rose-900 sm:flex-row sm:items-center"
            role="alert"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold">Could not connect to Knowledge Hub backend</p>
                <p className="mt-0.5 text-sm">{initialError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadDashboardData}
              className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173a66]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Section Tabs */}
        <nav
          className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs"
          aria-label="Knowledge Hub Sections"
          role="tablist"
        >
          {TABS.map((tab) => {
            const Icon = tab.Icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#0F294A] text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {initialLoading ? (
          <div className="ab-card flex items-center justify-center gap-3 rounded-2xl p-12 text-slate-600">
            <Loader2 className="h-6 w-6 animate-spin text-[#0D7A73]" aria-hidden="true" />
            <span className="text-base font-semibold">Loading Knowledge Hub content...</span>
          </div>
        ) : (
          <>
            {/* 1. OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <section aria-labelledby="categories-heading">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 id="categories-heading" className="text-xl font-bold text-[#0F294A]">
                      Learning Categories
                    </h2>
                    <span className="text-xs font-semibold text-slate-500">
                      Choose a category to begin
                    </span>
                  </div>

                  {categories.length === 0 ? (
                    <div className="ab-card mt-4 rounded-2xl p-8 text-center text-slate-600">
                      No learning categories are currently available.
                    </div>
                  ) : (
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {categories.map((cat) => {
                        const Icon = ICON_MAP[cat.iconName] || BookOpen;
                        const handleCategoryClick = () => {
                          if (cat.id === 'visual-cards') {
                            setActiveTab('cards');
                          } else if (cat.id === 'adhd-friendly-support') {
                            handleSupportModeChange('adhd-friendly');
                            setActiveTab('lessons');
                          } else if (cat.id === 'autism-friendly-support') {
                            handleSupportModeChange('autism-friendly');
                            setActiveTab('lessons');
                          } else {
                            setLessonCategoryFilter(cat.id);
                            refreshLessons(cat.id, lessonSearch, supportMode);
                            setActiveTab('lessons');
                          }
                        };

                        return (
                          <article
                            key={cat.id}
                            className="ab-card flex flex-col justify-between rounded-2xl p-5 shadow-xs"
                          >
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
                                  <Icon className="h-5 w-5" aria-hidden="true" />
                                </span>
                                {cat.lessonCount ? (
                                  <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#0F294A]">
                                    {cat.lessonCount} lessons
                                  </span>
                                ) : cat.cardCount ? (
                                  <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-[#0D7A73]">
                                    {cat.cardCount} cards
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                                    Optional Support
                                  </span>
                                )}
                              </div>
                              <h3 className="mt-4 text-lg font-bold text-slate-900">
                                {cat.title}
                              </h3>
                              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                {cat.description}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={handleCategoryClick}
                              className="mt-5 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0F294A] transition-colors hover:bg-slate-50"
                            >
                              <span>Explore</span>
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Verified Resources & Optional Neurodivergent Support Profiles */}
                {resources && (
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <section className="ab-card rounded-2xl p-6 shadow-xs">
                      <h2 className="text-lg font-bold text-[#0F294A]">
                        Verified Indian Sign Language (ISL) Resources
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Official references for practicing ISL vocabulary accurately without
                        unverified handshape guesses.
                      </p>

                      <div className="mt-4 space-y-3">
                        {(resources.externalResources || []).map((resItem) => (
                          <div
                            key={resItem.id}
                            className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="text-base font-bold text-slate-900">
                                  {resItem.title}
                                </h3>
                                <p className="mt-1 text-sm text-slate-600">
                                  {resItem.description}
                                </p>
                                <p className="mt-2 text-xs font-medium text-slate-500">
                                  Attribution: {resItem.attribution?.organization}
                                </p>
                              </div>
                              <a
                                href={resItem.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0F294A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#173a66]"
                              >
                                <span>Visit</span>
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="ab-card rounded-2xl p-6 shadow-xs">
                      <h2 className="text-lg font-bold text-[#0F294A]">
                        Customizable Focus &amp; Sensory Support
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Optional, non-diagnostic study layouts you can switch on or customize in
                        Preferences.
                      </p>

                      <div className="mt-4 space-y-3">
                        {resources.supportProfiles?.adhdFriendly && (
                          <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-4">
                            <h3 className="text-sm font-bold text-[#0D7A73]">
                              {resources.supportProfiles.adhdFriendly.label}
                            </h3>
                            <p className="mt-1 text-xs text-slate-700">
                              {resources.supportProfiles.adhdFriendly.note}
                            </p>
                          </div>
                        )}
                        {resources.supportProfiles?.autismFriendly && (
                          <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4">
                            <h3 className="text-sm font-bold text-[#0F294A]">
                              {resources.supportProfiles.autismFriendly.label}
                            </h3>
                            <p className="mt-1 text-xs text-slate-700">
                              {resources.supportProfiles.autismFriendly.note}
                            </p>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => setActiveTab('preferences')}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0D7A73] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b655f]"
                        >
                          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                          <span>Customize Learning Preferences</span>
                        </button>
                      </div>
                    </section>
                  </div>
                )}
              </div>
            )}

            {/* 2. LESSONS TAB */}
            {activeTab === 'lessons' && (
              <div className="space-y-5">
                {/* Filters Bar */}
                <div className="ab-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'all', label: 'All Lessons' },
                      { id: 'isl-learning', label: 'Indian Sign Language (ISL)' },
                      { id: 'hospital-communication', label: 'Hospital Communication' },
                    ].map((catTab) => (
                      <button
                        key={catTab.id}
                        type="button"
                        onClick={() => {
                          setLessonCategoryFilter(catTab.id);
                          refreshLessons(catTab.id, lessonSearch, supportMode);
                        }}
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                          lessonCategoryFilter === catTab.id
                            ? 'bg-[#0F294A] text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {catTab.label}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      refreshLessons(lessonCategoryFilter, lessonSearch, supportMode);
                    }}
                    className="flex items-center gap-2"
                  >
                    <div className="relative flex-1">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={lessonSearch}
                        onChange={(e) => setLessonSearch(e.target.value)}
                        placeholder="Search lessons..."
                        aria-label="Search lessons"
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0F294A] focus:bg-white focus:outline-none sm:w-56"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#0D7A73] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#0b655f]"
                    >
                      Filter
                    </button>
                  </form>
                </div>

                {lessonError && (
                  <div
                    className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900"
                    role="alert"
                  >
                    {lessonError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Lesson List */}
                  <section className="space-y-3 lg:col-span-5" aria-label="Lesson list">
                    {lessonsLoading ? (
                      <div className="ab-card flex items-center gap-2 rounded-2xl p-6 text-sm font-semibold text-slate-600">
                        <Loader2 className="h-4 w-4 animate-spin text-[#0D7A73]" />
                        <span>Loading lessons...</span>
                      </div>
                    ) : lessons.length === 0 ? (
                      <div className="ab-card rounded-2xl p-8 text-center">
                        <BookOpen className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
                        <p className="mt-2 font-bold text-slate-800">No matching lessons</p>
                        <p className="mt-1 text-sm text-slate-500">
                          Try clearing your search or switching category.
                        </p>
                      </div>
                    ) : (
                      lessons.map((lesson) => {
                        const isSelected = selectedLesson?.id === lesson.id;
                        const isCompleted = completedLessonIds.has(lesson.id);
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => handleOpenLesson(lesson.id)}
                            className={`ab-card w-full rounded-2xl p-4 text-left transition-all ${
                              isSelected
                                ? 'border-[#0F294A] ring-2 ring-[#0F294A]/20 shadow-sm'
                                : 'hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="rounded-lg bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#0F294A]">
                                {lesson.category === 'isl-learning' ? 'ISL' : 'Hospital'}
                              </span>
                              {isCompleted && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-[#0D7A73]">
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  Completed
                                </span>
                              )}
                            </div>
                            <h3 className="mt-2 text-base font-bold text-slate-900">
                              {lesson.title}
                            </h3>
                            <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                              {lesson.description}
                            </p>
                            <div className="mt-3 flex items-center gap-3 text-xs font-medium text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                {lesson.estimatedMinutes} min
                              </span>
                              <span className="capitalize">{lesson.difficultyLevel}</span>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </section>

                  {/* Lesson Detail Panel */}
                  <section className="lg:col-span-7" aria-label="Selected lesson details">
                    <div className="ab-card sticky top-24 rounded-2xl p-6 shadow-sm">
                      {lessonDetailLoading ? (
                        <div className="flex items-center justify-center gap-2 py-12 text-slate-600">
                          <Loader2 className="h-5 w-5 animate-spin text-[#0D7A73]" />
                          <span>Loading lesson...</span>
                        </div>
                      ) : !selectedLesson ? (
                        <div className="py-12 text-center text-slate-500">
                          Select a lesson from the list to begin.
                        </div>
                      ) : (
                        <div className="space-y-5">
                          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-sky-50 px-3 py-0.5 text-xs font-bold text-[#0F294A]">
                                  {selectedLesson.category === 'isl-learning'
                                    ? 'Indian Sign Language (ISL)'
                                    : 'Hospital Communication'}
                                </span>
                                <span className="text-xs font-semibold text-slate-500">
                                  {selectedLesson.estimatedMinutes} min &middot;{' '}
                                  {selectedLesson.difficultyLevel}
                                </span>
                              </div>
                              <h2 className="mt-2 text-xl font-bold text-[#0F294A]">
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
                              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                            >
                              <Volume2 className="h-4 w-4 text-[#0D7A73]" aria-hidden="true" />
                              <span>
                                {speechSynthesis.isSpeaking ? 'Stop Audio' : 'Listen'}
                              </span>
                            </button>
                          </div>

                          <p className="text-base leading-relaxed text-slate-700">
                            {selectedLesson.description}
                          </p>

                          {/* Autism-friendly Predictable Structure Banner */}
                          {selectedLesson.activeSupportMode === 'autism-friendly' &&
                            selectedLesson.predictableStructure && (
                              <div className="space-y-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
                                <p className="text-xs font-bold uppercase tracking-wide text-[#0F294A]">
                                  Predictable Lesson Structure
                                </p>
                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                                  <div className="rounded-xl bg-white p-3">
                                    <p className="text-[11px] font-bold uppercase text-slate-500">
                                      1. Goal
                                    </p>
                                    <p className="mt-1 text-xs font-medium text-slate-800">
                                      {selectedLesson.predictableStructure.goal}
                                    </p>
                                  </div>
                                  <div className="rounded-xl bg-white p-3">
                                    <p className="text-[11px] font-bold uppercase text-slate-500">
                                      2. Visual Cue
                                    </p>
                                    <p className="mt-1 text-xs font-medium text-slate-800">
                                      {selectedLesson.predictableStructure.visualCue}
                                    </p>
                                  </div>
                                  <div className="rounded-xl bg-white p-3">
                                    <p className="text-[11px] font-bold uppercase text-slate-500">
                                      3. Sensory Tip
                                    </p>
                                    <p className="mt-1 text-xs font-medium text-slate-800">
                                      {selectedLesson.predictableStructure.sensoryTip}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )}

                          {/* Step-by-Step Instructions */}
                          <div>
                            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                              Learning Instructions
                            </h3>
                            <ol className="mt-2.5 space-y-2.5">
                              {selectedLesson.learningInstructions.map((step, index) => (
                                <li
                                  key={step}
                                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm text-slate-800"
                                >
                                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F294A] text-xs font-bold text-white">
                                    {index + 1}
                                  </span>
                                  <span className="leading-relaxed">{step}</span>
                                </li>
                              ))}
                            </ol>
                          </div>

                          {/* ADHD-friendly One-Activity-at-a-Time Micro Tasks */}
                          {selectedLesson.activeSupportMode === 'adhd-friendly' &&
                            selectedLesson.microTasks?.length > 0 && (
                              <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-4">
                                <p className="text-xs font-bold uppercase tracking-wide text-[#0D7A73]">
                                  Bite-Sized Micro-Tasks (One Step at a Time)
                                </p>
                                <div className="mt-2.5 space-y-2">
                                  {selectedLesson.microTasks.map((task, idx) => {
                                    const taskKey = `${selectedLesson.id}-${idx}`;
                                    const checked = Boolean(checkedMicroTasks[taskKey]);
                                    return (
                                      <label
                                        key={taskKey}
                                        className="flex cursor-pointer items-center gap-3 rounded-xl bg-white p-3 text-sm font-medium text-slate-800"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={checked}
                                          onChange={() =>
                                            setCheckedMicroTasks((prev) => ({
                                              ...prev,
                                              [taskKey]: !prev[taskKey],
                                            }))
                                          }
                                          className="h-4 w-4 accent-[#0D7A73]"
                                        />
                                        <span className={checked ? 'line-through text-slate-400' : ''}>
                                          {task}
                                        </span>
                                      </label>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                          {/* Verified External Source & Media Notice */}
                          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                            <p className="font-bold text-slate-800">
                              Source &amp; Attribution:{' '}
                              {selectedLesson.attribution?.organization || 'Accessibility Bridge'}
                            </p>
                            {selectedLesson.attribution?.note && (
                              <p className="mt-1">{selectedLesson.attribution.note}</p>
                            )}
                            {selectedLesson.mediaUrl === null && selectedLesson.sourceUrl && (
                              <p className="mt-1.5">
                                Direct video demonstrations are hosted on the official ISLRTC portal:{' '}
                                <a
                                  href={selectedLesson.sourceUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-bold text-[#0D7A73] hover:underline"
                                >
                                  <span>{selectedLesson.sourceUrl}</span>
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                              </p>
                            )}
                          </div>

                          {/* AI Simplified Lesson View */}
                          {lessonSimplification && (
                            <div className="rounded-xl border border-sky-200 bg-sky-50/80 p-4">
                              <p className="text-xs font-bold uppercase tracking-wide text-[#0F294A]">
                                AI Plain-Language Summary
                              </p>
                              <p className="mt-2 whitespace-pre-line text-sm font-medium leading-relaxed text-slate-900">
                                {lessonSimplification.simplifiedText}
                              </p>
                            </div>
                          )}

                          {lessonActionNotice && (
                            <p
                              className="text-sm font-semibold text-[#0D7A73]"
                              role="status"
                            >
                              {lessonActionNotice}
                            </p>
                          )}

                          {/* Action Buttons */}
                          <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4">
                            <button
                              type="button"
                              onClick={() => handleMarkLessonComplete(selectedLesson.id)}
                              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white transition-colors ${
                                completedLessonIds.has(selectedLesson.id)
                                  ? 'bg-[#0D7A73]'
                                  : 'bg-[#0F294A] hover:bg-[#173a66]'
                              }`}
                            >
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              <span>
                                {completedLessonIds.has(selectedLesson.id)
                                  ? 'Completed'
                                  : 'Mark Lesson Complete'}
                              </span>
                            </button>

                            <button
                              type="button"
                              disabled={lessonSimplifying}
                              onClick={() => handleSimplifyLesson(selectedLesson)}
                              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-4 py-2 text-sm font-semibold text-[#0F294A] hover:bg-sky-100 disabled:opacity-60"
                            >
                              <Sparkles className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                              <span>
                                {lessonSimplifying ? 'Simplifying...' : 'Explain Simply (AI)'}
                              </span>
                            </button>

                            {selectedLesson.quizAvailable && selectedLesson.quizId && (
                              <button
                                type="button"
                                onClick={() => handleStartQuiz(selectedLesson.quizId)}
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                              >
                                <Award className="h-4 w-4 text-[#0D7A73]" aria-hidden="true" />
                                <span>Take Related Quiz</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              </div>
            )}

            {/* 3. VISUAL COMMUNICATION CARDS TAB */}
            {activeTab === 'cards' && (
              <section className="space-y-5" aria-labelledby="visual-cards-heading">
                <div className="ab-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 id="visual-cards-heading" className="text-xl font-bold text-[#0F294A]">
                      Visual Communication Cards
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Show or play clear cards in English, Kannada, and Hindi.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2">
                      <Languages className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
                      <select
                        value={cardLanguage}
                        onChange={(e) => handleCardsLanguageChange(e.target.value)}
                        aria-label="Select card display language"
                        className="bg-transparent text-sm font-semibold text-slate-800 focus:outline-none"
                      >
                        {LANGUAGE_OPTIONS.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <select
                      value={cardCategoryFilter}
                      onChange={(e) => handleCardsCategoryChange(e.target.value)}
                      aria-label="Filter visual cards by category"
                      className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 focus:outline-none"
                    >
                      {cardCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat === 'all' ? 'All Categories' : cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {cardsError && (
                  <div
                    className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900"
                    role="alert"
                  >
                    {cardsError}
                  </div>
                )}

                {cardsLoading ? (
                  <div className="ab-card flex items-center gap-2 rounded-2xl p-8 text-slate-600">
                    <Loader2 className="h-5 w-5 animate-spin text-[#0D7A73]" />
                    <span>Loading cards...</span>
                  </div>
                ) : cards.length === 0 ? (
                  <div className="ab-card rounded-2xl p-8 text-center text-slate-500">
                    No visual cards found for this filter.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {cards.map((card) => {
                      const Icon = ICON_MAP[card.iconName] || MessageSquare;
                      const knText = card.translations?.kn;
                      const hiText = card.translations?.hi;
                      const spokenText =
                        card.translations?.[cardLanguage] || card.text;

                      return (
                        <article
                          key={card.id}
                          className="ab-card flex flex-col justify-between rounded-2xl p-5 shadow-xs"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
                                <Icon className="h-5 w-5" aria-hidden="true" />
                              </span>
                              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                                {card.category}
                              </span>
                            </div>

                            <h3 className="mt-4 text-lg font-bold text-[#0F294A]">
                              {card.text}
                            </h3>

                            <div className="mt-2 space-y-1 text-sm">
                              {knText && (
                                <p className="font-medium text-[#0D7A73]">
                                  <span className="text-xs font-bold text-slate-500">KN: </span>
                                  {knText}
                                </p>
                              )}
                              {hiText && (
                                <p className="font-medium text-[#0F294A]">
                                  <span className="text-xs font-bold text-slate-500">HI: </span>
                                  {hiText}
                                </p>
                              )}
                            </div>

                            <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                              {card.description}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={!audioEnabled || !speechSynthesis.isSupported}
                            onClick={() => speechSynthesis.speak(spokenText)}
                            className="mt-4 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                          >
                            <Volume2 className="h-4 w-4 text-[#0D7A73]" aria-hidden="true" />
                            <span>Speak ({cardLanguage.toUpperCase()})</span>
                          </button>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* 4. QUIZZES & PRACTICE TAB */}
            {activeTab === 'quizzes' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Quiz Runner */}
                <section className="space-y-4 lg:col-span-7" aria-labelledby="quizzes-heading">
                  <div className="ab-card rounded-2xl p-6 shadow-xs">
                    <h2 id="quizzes-heading" className="text-xl font-bold text-[#0F294A]">
                      Knowledge Quizzes
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Non-diagnostic beginner checks scored on the server with clear explanations.
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {quizzes.map((q) => {
                        const active = activeQuiz?.id === q.id;
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => handleStartQuiz(q.id)}
                            className={`rounded-xl border p-3.5 text-left transition-colors ${
                              active
                                ? 'border-[#0F294A] bg-sky-50/70 ring-2 ring-[#0F294A]/20'
                                : 'border-slate-200 bg-white hover:bg-slate-50'
                            }`}
                          >
                            <p className="text-sm font-bold text-[#0F294A]">{q.title}</p>
                            <p className="mt-1 text-xs text-slate-500">
                              {q.questionCount} questions &middot; {q.estimatedMinutes} min
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {quizError && (
                      <div
                        className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900"
                        role="alert"
                      >
                        {quizError}
                      </div>
                    )}

                    {quizLoading ? (
                      <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-slate-600">
                        <Loader2 className="h-4 w-4 animate-spin text-[#0D7A73]" />
                        <span>Loading quiz questions...</span>
                      </div>
                    ) : !activeQuiz ? (
                      <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                        Select a quiz above to begin.
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitQuiz} className="mt-6 space-y-5">
                        <div className="border-b border-slate-200 pb-3">
                          <h3 className="text-lg font-bold text-slate-900">
                            {activeQuiz.title}
                          </h3>
                          <p className="mt-1 text-sm text-slate-600">
                            {activeQuiz.description}
                          </p>
                        </div>

                        {activeQuiz.questions.map((question, qIndex) => (
                          <fieldset
                            key={question.id}
                            className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                          >
                            <legend className="px-1 text-sm font-bold text-[#0F294A]">
                              {qIndex + 1}. {question.prompt}
                            </legend>
                            <div className="mt-3 space-y-2">
                              {question.options.map((opt) => {
                                const selected = quizAnswers[question.id] === opt.id;
                                return (
                                  <label
                                    key={opt.id}
                                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                                      selected
                                        ? 'border-[#0D7A73] bg-teal-50 text-[#0F294A]'
                                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                                    }`}
                                  >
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
                                      className="h-4 w-4 accent-[#0D7A73]"
                                    />
                                    <span>{opt.text}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </fieldset>
                        ))}

                        <button
                          type="submit"
                          disabled={quizSubmitting}
                          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0D7A73] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0b655f] disabled:opacity-60"
                        >
                          {quizSubmitting ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>{quizSubmitting ? 'Grading...' : 'Submit Quiz'}</span>
                        </button>
                      </form>
                    )}

                    {/* Quiz Result */}
                    {quizResult && (
                      <div className="mt-6 space-y-4 rounded-2xl border-2 border-[#0D7A73] bg-teal-50/50 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wide text-[#0D7A73]">
                              Quiz Score
                            </p>
                            <p className="text-2xl font-bold text-[#0F294A]">
                              {quizResult.score} / {quizResult.totalQuestions} ({quizResult.percentage}%)
                            </p>
                          </div>
                          <span className="rounded-full bg-[#0D7A73] px-3.5 py-1 text-xs font-bold text-white">
                            Saved to Progress
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-slate-800">
                          {quizResult.feedback}
                        </p>

                        <div className="space-y-2">
                          {quizResult.results.map((item, idx) => (
                            <div
                              key={item.questionId}
                              className={`rounded-xl border p-3 text-xs ${
                                item.isCorrect
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                                  : 'border-amber-300 bg-amber-50 text-amber-950'
                              }`}
                            >
                              <p className="font-bold">
                                Question {idx + 1}: {item.isCorrect ? 'Correct' : 'Review'}
                              </p>
                              <p className="mt-0.5">{item.explanation}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </section>

                {/* AI Practice Generator */}
                <section className="lg:col-span-5" aria-labelledby="practice-heading">
                  <div className="ab-card rounded-2xl p-6 shadow-xs">
                    <h2 id="practice-heading" className="text-lg font-bold text-[#0F294A]">
                      AI Practice Generator
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Generate extra beginner practice questions using Groq AI.
                    </p>

                    <form onSubmit={handleGeneratePractice} className="mt-4 space-y-3">
                      <div>
                        <label
                          htmlFor="practice-lesson-select"
                          className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                        >
                          Choose a Lesson
                        </label>
                        <select
                          id="practice-lesson-select"
                          value={practiceLessonId}
                          onChange={(e) => setPracticeLessonId(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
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
                          className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                        >
                          Or Custom Topic (Optional)
                        </label>
                        <input
                          id="practice-custom-topic"
                          type="text"
                          value={practiceTopic}
                          onChange={(e) => setPracticeTopic(e.target.value)}
                          placeholder="e.g., Asking for pharmacy dosage timing"
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="practice-count"
                          className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                        >
                          Questions (1–5)
                        </label>
                        <select
                          id="practice-count"
                          value={practiceCount}
                          onChange={(e) => setPracticeCount(Number(e.target.value))}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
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
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173a66] disabled:opacity-60"
                      >
                        {practiceLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>
                          {practiceLoading ? 'Generating...' : 'Generate Practice Questions'}
                        </span>
                      </button>
                    </form>

                    {practiceError && (
                      <div
                        className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-900"
                        role="alert"
                      >
                        {practiceError}
                      </div>
                    )}

                    {practiceData?.questions?.length > 0 && (
                      <div className="mt-5 space-y-4">
                        <p className="text-xs font-bold uppercase tracking-wide text-[#0D7A73]">
                          Practice: {practiceData.topic}
                        </p>
                        {practiceData.questions.map((q, idx) => {
                          const picked = practiceSelections[q.id];
                          const answered = picked !== undefined;
                          return (
                            <div
                              key={q.id}
                              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                            >
                              <p className="text-sm font-bold text-slate-900">
                                {idx + 1}. {q.prompt}
                              </p>
                              <div className="mt-2.5 space-y-1.5">
                                {q.options.map((opt, optIdx) => {
                                  const isPicked = picked === optIdx;
                                  const isCorrect = optIdx === q.correctIndex;
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() =>
                                        setPracticeSelections((prev) => ({
                                          ...prev,
                                          [q.id]: optIdx,
                                        }))
                                      }
                                      className={`w-full rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                                        !answered
                                          ? 'border-slate-200 bg-white text-slate-800 hover:bg-slate-100'
                                          : isCorrect
                                            ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                                            : isPicked
                                              ? 'border-rose-300 bg-rose-50 text-rose-900'
                                              : 'border-slate-200 bg-white text-slate-500'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                              {q.hint && (
                                <p className="mt-2 text-xs text-slate-500">Hint: {q.hint}</p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </section>
              </div>
            )}

            {/* 5. AI ASSISTANT & SIMPLIFIER TAB */}
            {activeTab === 'assistant' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Ask Learning Assistant */}
                <section className="ab-card rounded-2xl p-6 shadow-xs" aria-labelledby="ai-ask-heading">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
                      <Brain className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 id="ai-ask-heading" className="text-lg font-bold text-[#0F294A]">
                        AI Learning Assistant
                      </h2>
                      <p className="text-xs text-slate-600">
                        Ask about ISL learning, hospital communication, or accessibility tips.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleAskSubmit} className="mt-4 space-y-3">
                    <div>
                      <label
                        htmlFor="ai-ask-topic"
                        className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                      >
                        Topic (Optional)
                      </label>
                      <input
                        id="ai-ask-topic"
                        type="text"
                        value={askTopic}
                        onChange={(e) => setAskTopic(e.target.value)}
                        placeholder="e.g., Indian Sign Language, Registration"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0F294A] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="ai-ask-question"
                        className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                      >
                        Your Question
                      </label>
                      <textarea
                        id="ai-ask-question"
                        rows={4}
                        maxLength={1000}
                        value={askQuestion}
                        onChange={(e) => setAskQuestion(e.target.value)}
                        placeholder="Ask how to practice ISL calmly or communicate at a clinic desk..."
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-slate-900 focus:border-[#0F294A] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <select
                        value={askLanguage}
                        onChange={(e) => setAskLanguage(e.target.value)}
                        aria-label="Response language"
                        className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800"
                      >
                        {LANGUAGE_OPTIONS.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="submit"
                        disabled={askLoading}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0D7A73] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0b655f] disabled:opacity-60"
                      >
                        {askLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>{askLoading ? 'Thinking...' : 'Ask Assistant'}</span>
                      </button>
                    </div>
                  </form>

                  {askError && (
                    <div
                      className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900"
                      role="alert"
                    >
                      {askError}
                    </div>
                  )}

                  {askResult && (
                    <div
                      className={`mt-5 space-y-3 rounded-2xl border p-4 ${
                        askResult.emergencyEscalated
                          ? 'border-rose-400 bg-rose-50'
                          : 'border-teal-200 bg-teal-50/50'
                      }`}
                    >
                      <p className="text-sm font-semibold leading-relaxed text-slate-900">
                        {askResult.answer}
                      </p>

                      {askResult.keySteps?.length > 0 && (
                        <ol className="space-y-1.5 text-sm text-slate-800">
                          {askResult.keySteps.map((step, i) => (
                            <li key={step} className="flex gap-2">
                              <span className="font-bold text-[#0F294A]">{i + 1}.</span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      )}

                      {askResult.safetyNotice && (
                        <p className="text-xs font-medium text-slate-600">
                          {askResult.safetyNotice}
                        </p>
                      )}
                    </div>
                  )}
                </section>

                {/* AI Text Simplifier */}
                <section
                  className="ab-card rounded-2xl p-6 shadow-xs"
                  aria-labelledby="ai-simplify-heading"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0F294A]">
                      <Sparkles className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 id="ai-simplify-heading" className="text-lg font-bold text-[#0F294A]">
                        Plain-Language Text Simplifier
                      </h2>
                      <p className="text-xs text-slate-600">
                        Convert complicated hospital or educational text into short numbered steps.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleSimplifySubmit} className="mt-4 space-y-3">
                    <div>
                      <label
                        htmlFor="ai-simplify-mode"
                        className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                      >
                        Backend Endpoint
                      </label>
                      <select
                        id="ai-simplify-mode"
                        value={simplifyEndpointMode}
                        onChange={(e) => setSimplifyEndpointMode(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800"
                      >
                        <option value="knowledge">
                          Knowledge Simplifier (POST /api/knowledge/simplify)
                        </option>
                        <option value="existing-ai">
                          Staff Instruction Simplifier (POST /api/ai/simplify)
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="ai-simplify-input"
                        className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                      >
                        Text to Simplify
                      </label>
                      <textarea
                        id="ai-simplify-input"
                        rows={4}
                        maxLength={2000}
                        value={simplifyInput}
                        onChange={(e) => setSimplifyInput(e.target.value)}
                        placeholder="Paste complex instructions here (e.g., Please proceed to the outpatient registration counter with your referral slip before 10:00 AM)..."
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-slate-900 focus:border-[#0F294A] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <select
                        value={simplifyLanguage}
                        onChange={(e) => setSimplifyLanguage(e.target.value)}
                        aria-label="Simplified output language"
                        className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800"
                      >
                        {LANGUAGE_OPTIONS.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="submit"
                        disabled={simplifyLoading}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#173a66] disabled:opacity-60"
                      >
                        {simplifyLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>{simplifyLoading ? 'Simplifying...' : 'Simplify Text'}</span>
                      </button>
                    </div>
                  </form>

                  {simplifyError && (
                    <div
                      className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900"
                      role="alert"
                    >
                      {simplifyError}
                    </div>
                  )}

                  {simplifyResult && (
                    <div className="mt-5 space-y-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wide text-[#0F294A]">
                          Simplified Steps
                        </span>
                        <button
                          type="button"
                          disabled={!audioEnabled || !speechSynthesis.isSupported}
                          onClick={() => speechSynthesis.speak(simplifyResult.simplifiedText)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 disabled:opacity-50"
                        >
                          <Volume2 className="h-3.5 w-3.5 text-[#0D7A73]" aria-hidden="true" />
                          <span>Read Aloud</span>
                        </button>
                      </div>
                      <p className="whitespace-pre-line text-sm font-medium leading-relaxed text-slate-900">
                        {simplifyResult.simplifiedText}
                      </p>
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* 6. PROGRESS & PREFERENCES TAB */}
            {activeTab === 'preferences' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Preferences Form */}
                <section className="lg:col-span-7" aria-labelledby="pref-heading">
                  <div className="ab-card rounded-2xl p-6 shadow-xs">
                    <h2 id="pref-heading" className="text-xl font-bold text-[#0F294A]">
                      Accessibility &amp; Learning Preferences
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Customize how lessons look and behave. These optional settings do not store
                      or infer any medical diagnosis.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => applySupportPreset('adhd')}
                        className="rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-bold text-[#0D7A73] hover:bg-teal-100"
                      >
                        Apply Bite-Sized Focus Preset (ADHD-Friendly)
                      </button>
                      <button
                        type="button"
                        onClick={() => applySupportPreset('autism')}
                        className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-bold text-[#0F294A] hover:bg-sky-100"
                      >
                        Apply Predictable Sensory Preset (Autism-Friendly)
                      </button>
                    </div>

                    {prefDraft && (
                      <form onSubmit={handleSavePreferences} className="mt-5 space-y-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {[
                            {
                              key: 'simplifiedLanguage',
                              label: 'Simplified Language',
                              desc: 'Prefer shorter sentences and direct steps',
                            },
                            {
                              key: 'reducedMotion',
                              label: 'Reduced Motion',
                              desc: 'Minimize animations and transitions',
                            },
                            {
                              key: 'largeText',
                              label: 'Large Text',
                              desc: 'Increase base reading text size',
                            },
                            {
                              key: 'audioEnabled',
                              label: 'Audio Playback Enabled',
                              desc: 'Allow text-to-speech controls',
                            },
                            {
                              key: 'focusMode',
                              label: 'Focus Mode',
                              desc: 'Show bite-sized timer & single-task checklists',
                            },
                            {
                              key: 'visualInstructions',
                              label: 'Visual Instructions',
                              desc: 'Highlight visual cues & step blocks',
                            },
                          ].map((toggle) => {
                            const checked = Boolean(prefDraft[toggle.key]);
                            return (
                              <label
                                key={toggle.key}
                                className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                              >
                                <div>
                                  <span className="block text-sm font-bold text-slate-900">
                                    {toggle.label}
                                  </span>
                                  <span className="block text-xs text-slate-600">
                                    {toggle.desc}
                                  </span>
                                </div>
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) =>
                                    setPrefDraft((prev) => ({
                                      ...prev,
                                      [toggle.key]: e.target.checked,
                                    }))
                                  }
                                  className="mt-1 h-5 w-5 accent-[#0D7A73]"
                                />
                              </label>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="pref-language"
                              className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                            >
                              Preferred Language
                            </label>
                            <select
                              id="pref-language"
                              value={prefDraft.preferredLanguage}
                              onChange={(e) =>
                                setPrefDraft((prev) => ({
                                  ...prev,
                                  preferredLanguage: e.target.value,
                                }))
                              }
                              className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900"
                            >
                              {LANGUAGE_OPTIONS.map((opt) => (
                                <option key={opt.code} value={opt.code}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor="pref-pace"
                              className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                            >
                              Preferred Learning Pace
                            </label>
                            <select
                              id="pref-pace"
                              value={prefDraft.preferredLearningPace}
                              onChange={(e) =>
                                setPrefDraft((prev) => ({
                                  ...prev,
                                  preferredLearningPace: e.target.value,
                                }))
                              }
                              className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900"
                            >
                              <option value="standard">Standard</option>
                              <option value="bite-sized">Bite-sized (ADHD-friendly)</option>
                              <option value="step-by-step">Step-by-step (Autism-friendly)</option>
                            </select>
                          </div>
                        </div>

                        {prefError && (
                          <div
                            className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900"
                            role="alert"
                          >
                            {prefError}
                          </div>
                        )}

                        {prefSuccess && (
                          <div
                            className="rounded-xl border border-teal-300 bg-teal-50 px-4 py-3 text-sm font-semibold text-[#0D7A73]"
                            role="status"
                          >
                            {prefSuccess}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={prefSaving}
                          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0F294A] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#173a66] disabled:opacity-60"
                        >
                          {prefSaving ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>{prefSaving ? 'Saving...' : 'Save Preferences'}</span>
                        </button>
                      </form>
                    )}
                  </div>
                </section>

                {/* Progress History */}
                <section className="lg:col-span-5" aria-labelledby="progress-history-heading">
                  <div className="ab-card rounded-2xl p-6 shadow-xs">
                    <h2
                      id="progress-history-heading"
                      className="text-lg font-bold text-[#0F294A]"
                    >
                      Your Learning Progress
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Session ID: {sessionId}
                    </p>

                    <div className="mt-4 space-y-5">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          Completed Lessons ({completedCount})
                        </h3>
                        {(progress?.completedLessons || []).length === 0 ? (
                          <p className="mt-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                            No lessons marked complete yet. Open any lesson and click Mark Lesson
                            Complete.
                          </p>
                        ) : (
                          <ul className="mt-2 space-y-2">
                            {progress.completedLessons.map((item) => {
                              const matched = lessons.find((l) => l.id === item.lessonId);
                              return (
                                <li
                                  key={item.lessonId}
                                  className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50/50 px-3 py-2 text-xs font-semibold text-slate-800"
                                >
                                  <span>{matched?.title || item.lessonId}</span>
                                  <CheckCircle2
                                    className="h-4 w-4 shrink-0 text-[#0D7A73]"
                                    aria-hidden="true"
                                  />
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>

                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          Quiz Attempts ({progress?.quizAttempts?.length || 0})
                        </h3>
                        {(progress?.quizAttempts || []).length === 0 ? (
                          <p className="mt-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                            No quiz attempts yet. Try a quiz in the Quizzes &amp; Practice tab.
                          </p>
                        ) : (
                          <ul className="mt-2 space-y-2">
                            {progress.quizAttempts
                              .slice()
                              .reverse()
                              .slice(0, 6)
                              .map((attempt, idx) => (
                                <li
                                  key={`${attempt.quizId}-${attempt.recordedAt}-${idx}`}
                                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800"
                                >
                                  <span>{attempt.quizId}</span>
                                  <span className="text-[#0D7A73]">
                                    {attempt.score}/{attempt.totalQuestions} ({attempt.percentage}%)
                                  </span>
                                </li>
                              ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
}
