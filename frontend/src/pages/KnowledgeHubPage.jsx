import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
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
  Sparkles,
  Square,
  Stethoscope,
  Timer,
  Volume2,
  X,
} from 'lucide-react';
import { KnowledgeHeroIllustration } from '../components/knowledge/KnowledgeHeroIllustration';
import { KnowledgeLessonReader } from '../components/knowledge/KnowledgeLessonReader';
import { KnowledgeQuizSection } from '../components/knowledge/KnowledgeQuizSection';
import { useAccessibility } from '../context/AccessibilityContext';
import { LANGUAGE_OPTIONS } from '../data/communicationOptions';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { MainLayout } from '../layouts/MainLayout';
import {
  getCardSpeechPayload,
  getLanguageLabelForLocale,
  getSpeechLocaleForLanguage,
} from '../utils/speechVoiceUtils';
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

const CARD_ICON_MAP = {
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

const CATEGORY_ICON_MAP = {
  Hand,
  Hospital,
  LayoutGrid,
  Timer,
  Sparkles,
};

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'lessons', label: 'Lessons' },
  { id: 'cards', label: 'Visual Cards' },
  { id: 'quizzes', label: 'Quizzes & Practice' },
  { id: 'assistant', label: 'AI Assistant' },
  { id: 'preferences', label: 'Progress & Preferences' },
];

const SUPPORT_MODES = [
  { id: 'standard', label: 'Standard' },
  { id: 'adhd-friendly', label: 'Focus (ADHD)' },
  { id: 'autism-friendly', label: 'Predictable (Autism)' },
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

  const [categories, setCategories] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [viewedLessonIds, setViewedLessonIds] = useState([]);
  const [cards, setCards] = useState([]);
  const [resources, setResources] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [progress, setProgress] = useState(null);
  const [preferences, setPreferences] = useState(null);

  const [initialLoading, setInitialLoading] = useState(true);
  const [initialError, setInitialError] = useState('');
  const [lessonsLoading, setLessonsLoading] = useState(false);
  const [lessonDetailLoading, setLessonDetailLoading] = useState(false);
  const [lessonError, setLessonError] = useState('');
  const [lessonActionNotice, setLessonActionNotice] = useState('');
  const [lessonSimplification, setLessonSimplification] = useState(null);
  const [lessonSimplifying, setLessonSimplifying] = useState(false);

  const [lessonCategoryFilter, setLessonCategoryFilter] = useState('all');
  const [lessonSearch, setLessonSearch] = useState('');
  const [checkedMicroTasks, setCheckedMicroTasks] = useState({});

  const [cardLanguage, setCardLanguage] = useState(appLanguage || 'en');
  const [cardCategoryFilter, setCardCategoryFilter] = useState('all');
  const [cardsLoading, setCardsLoading] = useState(false);
  const [cardsError, setCardsError] = useState('');
  const [speakingCardId, setSpeakingCardId] = useState(null);
  const [cardSpeechNotice, setCardSpeechNotice] = useState('');

  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState(null);
  const [quizError, setQuizError] = useState('');

  const [practiceLessonId, setPracticeLessonId] = useState('isl-help');
  const [practiceTopic, setPracticeTopic] = useState('');
  const [practiceCount, setPracticeCount] = useState(3);
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [practiceError, setPracticeError] = useState('');
  const [practiceData, setPracticeData] = useState(null);
  const [practiceSelections, setPracticeSelections] = useState({});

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

  const [prefDraft, setPrefDraft] = useState(null);
  const [prefSaving, setPrefSaving] = useState(false);
  const [prefError, setPrefError] = useState('');
  const [prefSuccess, setPrefSuccess] = useState('');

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

  const cardSpeechLocale = useMemo(
    () => getSpeechLocaleForLanguage(cardLanguage),
    [cardLanguage]
  );
  const cardLanguageLabel = useMemo(
    () => getLanguageLabelForLocale(cardLanguage),
    [cardLanguage]
  );

  useEffect(() => {
    if (!speechSynthesis.isSpeaking) {
      setSpeakingCardId(null);
    }
  }, [speechSynthesis.isSpeaking]);

  useEffect(() => {
    if (activeTab !== 'cards') {
      setSpeakingCardId(null);
      setCardSpeechNotice('');
    }
  }, [activeTab]);

  useEffect(() => {
    if (speechSynthesis.speechError) {
      setCardSpeechNotice('');
    }
  }, [speechSynthesis.speechError]);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const refreshLessons = useCallback(
    async (
      nextCategory = lessonCategoryFilter,
      nextSearch = lessonSearch,
      nextMode = supportMode
    ) => {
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
          setSelectedLesson(updatedSelected || data.lessons?.[0] || null);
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

  const handleClearLessonFilters = async () => {
    setLessonCategoryFilter('all');
    setLessonSearch('');
    await refreshLessons('all', '', supportMode);
  };

  const handleSupportModeChange = async (nextMode) => {
    setSupportMode(nextMode);
    setLessonSimplification(null);
    await refreshLessons(lessonCategoryFilter, lessonSearch, nextMode);
  };

  const handleOpenLesson = async (lessonId, switchToLessonsTab = false) => {
    setLessonDetailLoading(true);
    setLessonError('');
    setLessonActionNotice('');
    setLessonSimplification(null);
    if (switchToLessonsTab) {
      setActiveTab('lessons');
    }

    try {
      const lesson = await fetchLessonById(lessonId, { supportMode });
      setSelectedLesson(lesson);
      setViewedLessonIds((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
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
      setLessonActionNotice('Saved to your completed lessons.');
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
    speechSynthesis.stop();
    speechSynthesis.clearSpeechError();
    setSpeakingCardId(null);
    setCardSpeechNotice('');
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

  const handleSpeakCard = (card) => {
    if (!audioEnabled || !speechSynthesis.isSupported) return;

    if (speakingCardId === card.id && speechSynthesis.isSpeaking) {
      speechSynthesis.stop();
      setSpeakingCardId(null);
      setCardSpeechNotice('Speech stopped.');
      return;
    }

    const payload = getCardSpeechPayload(card, cardLanguage);
    if (!payload.text || !payload.text.trim()) {
      speechSynthesis.stop();
      setSpeakingCardId(null);
      setCardSpeechNotice(
        `${payload.languageLabel} translation is missing for this card, so English speech was not played.`
      );
      return;
    }

    const started = speechSynthesis.speak(payload.text, payload.lang, {
      allowBackendFallback: true,
    });
    if (started) {
      setSpeakingCardId(card.id);
      setCardSpeechNotice(`Speaking in ${payload.languageLabel} (${payload.lang}): ${payload.text}`);
    } else {
      setSpeakingCardId(null);
      setCardSpeechNotice('');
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

  const handleRetryQuiz = () => {
    setQuizAnswers({});
    setQuizResult(null);
    setQuizError('');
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
  const sessionInProgressCount = viewedLessonIds.filter(
    (id) => !completedLessonIds.has(id)
  ).length;
  const showFocusTimer = supportMode === 'adhd-friendly' || Boolean(preferences?.focusMode);
  const hasActiveLessonFilter =
    lessonCategoryFilter !== 'all' || lessonSearch.trim().length > 0;

  const featuredLessons = useMemo(() => {
    if (hasActiveLessonFilter) return lessons;
    const islFeatured = lessons.filter((l) => l.category === 'isl-learning').slice(0, 3);
    const hospitalFeatured = lessons
      .filter((l) => l.category === 'hospital-communication')
      .slice(0, 3);
    const combined = [...islFeatured, ...hospitalFeatured];
    return combined.length > 0 ? combined : lessons.slice(0, 6);
  }, [hasActiveLessonFilter, lessons]);

  return (
    <MainLayout navVariant="landing">
      {/* Welcoming Clinical Learning Hero */}
      <section
        aria-labelledby="knowledge-hub-heading"
        className="border-b border-[#284973] bg-[#142B4A] text-[#FFFFFF]"
      >
        <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#2C4F7B] bg-[#1B365D] px-3 py-1 text-xs font-semibold text-[#DDF3F0]">
                <BookOpen className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
                <span>Knowledge Hub &amp; Learning Centre</span>
              </span>

              <h1
                id="knowledge-hub-heading"
                className="mt-4 text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-4xl sm:leading-[1.15]"
              >
                Learn. Understand. Communicate.
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#C6D4E3] sm:text-base">
                Explore Indian Sign Language guides, step-by-step hospital communication modules, trilingual visual cards, and calm self-paced quizzes designed for cognitive clarity.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('lessons')}
                  className="ab-btn-teal inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
                >
                  <span>Explore Learning Resources</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('cards')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#2C4F7B] bg-[#1B365D] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#245B85]"
                >
                  <LayoutGrid className="h-4 w-4 text-[#159A96]" aria-hidden="true" />
                  <span>Visual Cards</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <KnowledgeHeroIllustration />
            </div>
          </div>

          {/* Study Mode + Real Backend Learning Progress Strip */}
          <div className="mt-8 flex flex-col gap-4 border-t border-[#284973] py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#C6D4E3]">
                <span>
                  <strong className="font-semibold text-[#FFFFFF]">
                    {completedCount} of {totalLessonsCount || '—'}
                  </strong>{' '}
                  completed ({progressPct}%)
                </span>
                {sessionInProgressCount > 0 && (
                  <span>
                    <strong className="font-semibold text-[#DDF3F0]">
                      {sessionInProgressCount}
                    </strong>{' '}
                    opened in this session
                  </span>
                )}
                <span>
                  <strong className="font-semibold text-[#FFFFFF]">
                    {progress?.summary?.quizAttemptsCount ?? 0}
                  </strong>{' '}
                  quiz attempts
                  {(progress?.summary?.quizAttemptsCount ?? 0) > 0
                    ? ` · avg ${progress?.summary?.averageQuizPercentage ?? 0}%`
                    : ''}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div
                  role="progressbar"
                  aria-label="Lesson completion percentage"
                  aria-valuenow={progressPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-[#1B365D]"
                >
                  <div
                    className="h-full rounded-full bg-[#159A96] transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="text-[11px] font-semibold text-[#DDF3F0]">{progressPct}%</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C6D4E3]">
                Study Layout:
              </span>
              <div
                className="inline-flex flex-wrap rounded-lg border border-[#2C4F7B] bg-[#1B365D] p-0.5"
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
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#159A96] text-[#FFFFFF]'
                          : 'text-[#C6D4E3] hover:text-[#FFFFFF]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Optional Focus Timer Inline Strip */}
          {showFocusTimer && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#2C4F7B] bg-[#1B365D] px-4 py-2.5 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold text-[#DDF3F0]">
                  {formatTimer(timerSecondsLeft)}
                </span>
                <span className="text-[#C6D4E3]">
                  Optional focus timer — complete one small step, then rest.
                </span>
              </div>
              <div className="flex items-center gap-1.5">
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
                    className={`rounded border px-2 py-1 font-semibold ${
                      timerPresetMinutes === mins
                        ? 'border-[#159A96] bg-[#159A96] text-[#FFFFFF]'
                        : 'border-[#2C4F7B] bg-[#142B4A] text-[#C6D4E3]'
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
                  className="inline-flex items-center gap-1 rounded border border-[#2C4F7B] bg-[#245B85] px-2.5 py-1 font-semibold text-[#FFFFFF] hover:bg-[#1C486A]"
                >
                  {timerRunning ? (
                    <>
                      <Square className="h-3 w-3" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" aria-hidden="true" />
                      <span>Start</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {breakReminderVisible && (
            <div
              className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6CFA0] bg-[#FEF6E6] px-4 py-2.5 text-xs font-semibold text-[#8A5300]"
              role="status"
            >
              <span>Focus session complete. Consider a short stretch or water break.</span>
              <button
                type="button"
                onClick={() => {
                  setBreakReminderVisible(false);
                  setTimerSecondsLeft(timerPresetMinutes * 60);
                }}
                className="rounded border border-[#E6CFA0] bg-[#FFFFFF] px-2.5 py-1 text-[#172B3A]"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Clean Tab Navigation */}
          <nav
            className="-mb-px flex gap-1 overflow-x-auto border-t border-[#284973] pt-1.5"
            aria-label="Knowledge Hub Sections"
            role="tablist"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                    active
                      ? 'border-[#159A96] bg-[#1B365D] text-[#FFFFFF]'
                      : 'border-transparent text-[#C6D4E3] hover:text-[#FFFFFF]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        {initialError && (
          <div
            className="flex flex-col justify-between gap-3 rounded-xl border border-[#E8B8B4] bg-[#FDF0EF] p-4 text-[#9E2A22] sm:flex-row sm:items-center"
            role="alert"
          >
            <div className="text-sm">
              <p className="font-semibold">Unable to connect to Knowledge Hub backend</p>
              <p className="mt-0.5 text-xs">{initialError}</p>
            </div>
            <button
              type="button"
              onClick={loadDashboardData}
              className="ab-btn-primary inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {initialLoading ? (
          <div className="flex items-center gap-2.5 py-12 text-sm font-medium text-[#516170]">
            <Loader2 className="h-4 w-4 animate-spin text-[#159A96]" aria-hidden="true" />
            <span>Loading Knowledge Hub curriculum...</span>
          </div>
        ) : (
          <>
            {/* 1. OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-10">
                {/* Learning Category Navigation */}
                <section aria-labelledby="categories-heading" className="space-y-4">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <div>
                      <h2
                        id="categories-heading"
                        className="text-xl font-bold tracking-tight text-[#172B3A]"
                      >
                        Learning Categories
                      </h2>
                      <p className="mt-1 text-sm text-[#516170]">
                        Select a track to explore lessons, visual cards, or customized study pacing.
                      </p>
                    </div>
                  </div>

                  {categories.length === 0 ? (
                    <p className="text-sm text-[#516170]">No learning categories available.</p>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {categories.map((cat) => {
                        const CatIcon = CATEGORY_ICON_MAP[cat.iconName] || BookOpen;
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
                            className="ab-card flex flex-col justify-between rounded-xl p-5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#DDF3F0] text-[#0D6E6B]">
                                  <CatIcon className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <span className="rounded-md bg-[#F3F6F8] px-2.5 py-1 text-xs font-semibold text-[#516170]">
                                  {cat.lessonCount
                                    ? `${cat.lessonCount} lessons`
                                    : cat.cardCount
                                      ? `${cat.cardCount} cards`
                                      : 'Study mode'}
                                </span>
                              </div>

                              <h3 className="mt-4 text-base font-bold text-[#172B3A]">
                                {cat.title}
                              </h3>
                              <p className="mt-1.5 text-sm leading-relaxed text-[#516170]">
                                {cat.description}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={handleCategoryClick}
                              className="ab-btn-secondary mt-5 inline-flex min-h-[40px] items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold"
                            >
                              <span>Explore Track</span>
                              <ArrowRight
                                className="h-4 w-4 text-[#159A96]"
                                aria-hidden="true"
                              />
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Featured Learning Resources with Search & Filter */}
                <section
                  id="kh-learning-explorer"
                  aria-labelledby="featured-resources-heading"
                  className="space-y-4"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-[#E1E8ED] pb-4 lg:flex-row lg:items-end">
                    <div>
                      <h2
                        id="featured-resources-heading"
                        className="text-xl font-bold tracking-tight text-[#172B3A]"
                      >
                        {hasActiveLessonFilter ? 'Matching Learning Modules' : 'Featured Learning Modules'}
                      </h2>
                      <p className="mt-1 text-sm text-[#516170]">
                        Search or filter lessons by category to start learning right away.
                      </p>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        refreshLessons(lessonCategoryFilter, lessonSearch, supportMode);
                      }}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <div className="relative flex-1 sm:flex-initial">
                        <Search
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#637381]"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={lessonSearch}
                          onChange={(e) => setLessonSearch(e.target.value)}
                          placeholder="Search lessons..."
                          aria-label="Search learning resources"
                          className="ab-input w-full rounded-lg py-2 pl-9 pr-3 text-sm sm:w-56"
                        />
                      </div>
                      <button
                        type="submit"
                        className="ab-btn-primary min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold"
                      >
                        Search
                      </button>
                      {hasActiveLessonFilter && (
                        <button
                          type="button"
                          onClick={handleClearLessonFilters}
                          className="ab-btn-secondary inline-flex min-h-[40px] items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Clear</span>
                        </button>
                      )}
                    </form>
                  </div>

                  {/* Category Filter Pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'all', label: 'All Topics' },
                      { id: 'isl-learning', label: 'Sign Language (ISL)' },
                      { id: 'hospital-communication', label: 'Hospital Communication' },
                    ].map((pill) => {
                      const active = lessonCategoryFilter === pill.id;
                      return (
                        <button
                          key={pill.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setLessonCategoryFilter(pill.id);
                            refreshLessons(pill.id, lessonSearch, supportMode);
                          }}
                          className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? 'border-[#245B85] bg-[#245B85] text-[#FFFFFF]'
                              : 'border-[#E1E8ED] bg-[#FFFFFF] text-[#516170] hover:bg-[#E8EEF3]'
                          }`}
                        >
                          {pill.label}
                        </button>
                      );
                    })}
                  </div>

                  {lessonsLoading ? (
                    <div className="flex items-center gap-2 py-8 text-sm text-[#516170]">
                      <Loader2 className="h-4 w-4 animate-spin text-[#159A96]" aria-hidden="true" />
                      <span>Searching lessons...</span>
                    </div>
                  ) : featuredLessons.length === 0 ? (
                    <div className="ab-card rounded-xl p-8 text-center">
                      <p className="text-base font-semibold text-[#172B3A]">
                        No matching lessons found
                      </p>
                      <p className="mt-1 text-sm text-[#516170]">
                        Try another keyword or clear your active category and search filters.
                      </p>
                      <button
                        type="button"
                        onClick={handleClearLessonFilters}
                        className="ab-btn-primary mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Clear Active Filters</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {featuredLessons.map((lesson) => {
                        const isCompleted = completedLessonIds.has(lesson.id);
                        const isViewed = viewedLessonIds.includes(lesson.id);
                        const isIsl = lesson.category === 'isl-learning';

                        return (
                          <article
                            key={lesson.id}
                            className="ab-card flex flex-col justify-between rounded-xl p-5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#DDF3F0] px-2.5 py-1 text-[11px] font-semibold text-[#0D6E6B]">
                                  {isIsl ? (
                                    <Hand className="h-3.5 w-3.5" aria-hidden="true" />
                                  ) : (
                                    <Hospital className="h-3.5 w-3.5" aria-hidden="true" />
                                  )}
                                  <span>{isIsl ? 'Sign Language' : 'Hospital Care'}</span>
                                </span>

                                {lesson.estimatedMinutes && (
                                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#637381]">
                                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{lesson.estimatedMinutes} min</span>
                                  </span>
                                )}
                              </div>

                              <h3 className="mt-3.5 text-base font-bold text-[#172B3A]">
                                {lesson.title}
                              </h3>
                              <p className="mt-1.5 text-sm leading-relaxed text-[#516170]">
                                {lesson.description}
                              </p>
                            </div>

                            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E1E8ED] pt-3.5">
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#516170]">
                                {isCompleted ? (
                                  <>
                                    <CheckCircle2
                                      className="h-4 w-4 text-[#159A96]"
                                      aria-hidden="true"
                                    />
                                    <span className="text-[#0D6E6B]">Completed</span>
                                  </>
                                ) : isViewed ? (
                                  <span className="text-[#245B85]">In session</span>
                                ) : (
                                  <span>Ready</span>
                                )}
                              </span>

                              <button
                                type="button"
                                onClick={() => handleOpenLesson(lesson.id, true)}
                                className="ab-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
                              >
                                <span>{isCompleted || isViewed ? 'Continue Learning' : 'Start Learning'}</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Verified ISL References & Optional Pacing Summary */}
                {resources && (
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <section className="ab-card rounded-xl p-6 lg:col-span-7">
                      <h2 className="text-lg font-bold text-[#172B3A]">
                        Verified ISLRTC Sign Language References
                      </h2>
                      <p className="mt-1 text-sm text-[#516170]">
                        Official Government of India portals for verified Indian Sign Language video demonstrations.
                      </p>

                      <div className="mt-4 divide-y divide-[#E1E8ED] border-t border-[#E1E8ED]">
                        {(resources.externalResources || []).map((resItem) => (
                          <div key={resItem.id} className="flex items-start justify-between gap-4 py-4">
                            <div>
                              <h3 className="text-sm font-semibold text-[#172B3A]">
                                {resItem.title}
                              </h3>
                              <p className="mt-1 text-xs leading-relaxed text-[#516170]">
                                {resItem.description}
                              </p>
                              <p className="mt-1 text-[11px] font-medium text-[#637381]">
                                {resItem.attribution?.organization}
                              </p>
                            </div>
                            <a
                              href={resItem.url}
                              target="_blank"
                              rel="noreferrer"
                              className="ab-btn-soft inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                            >
                              <span>Visit</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </div>
                        ))}
                      </div>
                    </section>

                    <aside className="ab-card flex flex-col justify-between rounded-xl p-6 lg:col-span-5">
                      <div className="space-y-4">
                        <h2 className="text-lg font-bold text-[#172B3A]">
                          Supportive Study Modes
                        </h2>
                        {resources.supportProfiles?.adhdFriendly && (
                          <div className="rounded-lg border-l-4 border-[#159A96] bg-[#F3F6F8] p-3.5">
                            <h3 className="text-xs font-bold text-[#172B3A]">
                              {resources.supportProfiles.adhdFriendly.label}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-[#516170]">
                              {resources.supportProfiles.adhdFriendly.note}
                            </p>
                          </div>
                        )}
                        {resources.supportProfiles?.autismFriendly && (
                          <div className="rounded-lg border-l-4 border-[#245B85] bg-[#F3F6F8] p-3.5">
                            <h3 className="text-xs font-bold text-[#172B3A]">
                              {resources.supportProfiles.autismFriendly.label}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-[#516170]">
                              {resources.supportProfiles.autismFriendly.note}
                            </p>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveTab('preferences')}
                        className="ab-btn-secondary mt-5 inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
                      >
                        <span>Customize Learning Preferences</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
                      </button>
                    </aside>
                  </div>
                )}
              </div>
            )}

            {/* 2. LESSONS TAB */}
            {activeTab === 'lessons' && (
              <div className="space-y-5">
                <div className="flex flex-col gap-3 border-b border-[#E1E8ED] pb-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'all', label: 'All Lessons' },
                      { id: 'isl-learning', label: 'Indian Sign Language (12)' },
                      { id: 'hospital-communication', label: 'Hospital Communication (7)' },
                    ].map((catTab) => (
                      <button
                        key={catTab.id}
                        type="button"
                        aria-pressed={lessonCategoryFilter === catTab.id}
                        onClick={() => {
                          setLessonCategoryFilter(catTab.id);
                          refreshLessons(catTab.id, lessonSearch, supportMode);
                        }}
                        className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          lessonCategoryFilter === catTab.id
                            ? 'border-[#245B85] bg-[#245B85] text-[#FFFFFF]'
                            : 'border-[#E1E8ED] bg-[#FFFFFF] text-[#516170] hover:bg-[#E8EEF3]'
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
                    className="flex flex-wrap items-center gap-2"
                  >
                    <div className="relative flex-1 sm:flex-initial">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#637381]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={lessonSearch}
                        onChange={(e) => setLessonSearch(e.target.value)}
                        placeholder="Search lessons..."
                        aria-label="Search lessons"
                        className="ab-input w-full rounded-lg py-1.5 pl-9 pr-3 text-xs sm:w-56 sm:text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="ab-btn-secondary min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold sm:text-sm"
                    >
                      Search
                    </button>
                    {hasActiveLessonFilter && (
                      <button
                        type="button"
                        onClick={handleClearLessonFilters}
                        className="ab-btn-soft inline-flex min-h-[38px] items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Clear Filters</span>
                      </button>
                    )}
                  </form>
                </div>

                {lessonError && (
                  <div
                    className="rounded-lg border border-[#E8B8B4] bg-[#FDF0EF] px-4 py-3 text-xs font-semibold text-[#9E2A22]"
                    role="alert"
                  >
                    {lessonError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Syllabus Sidebar */}
                  <aside className="lg:col-span-4" aria-label="Lesson syllabus">
                    {lessonsLoading ? (
                      <div className="flex items-center gap-2 py-6 text-xs text-[#516170]">
                        <Loader2 className="h-4 w-4 animate-spin text-[#159A96]" aria-hidden="true" />
                        <span>Loading syllabus...</span>
                      </div>
                    ) : lessons.length === 0 ? (
                      <div className="ab-card rounded-xl p-6 text-center">
                        <p className="text-sm font-semibold text-[#172B3A]">
                          No lessons match your filter
                        </p>
                        <p className="mt-1 text-xs text-[#516170]">
                          Reset search or category filters to view all lessons.
                        </p>
                        <button
                          type="button"
                          onClick={handleClearLessonFilters}
                          className="ab-btn-primary mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Clear Filters</span>
                        </button>
                      </div>
                    ) : (
                      <div className="ab-card max-h-[680px] divide-y divide-[#E1E8ED] overflow-y-auto rounded-xl">
                        {lessons.map((lesson) => {
                          const isSelected = selectedLesson?.id === lesson.id;
                          const isCompleted = completedLessonIds.has(lesson.id);
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => handleOpenLesson(lesson.id, false)}
                              className={`flex w-full items-start justify-between gap-2.5 border-l-4 px-4 py-3.5 text-left transition-colors ${
                                isSelected
                                  ? 'border-l-[#159A96] bg-[#DDF3F0]/80'
                                  : 'border-l-transparent bg-[#FFFFFF] hover:bg-[#F3F6F8]'
                              }`}
                            >
                              <div className="min-w-0">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#637381]">
                                  {lesson.category === 'isl-learning' ? 'ISL' : 'Hospital'}
                                  {lesson.estimatedMinutes ? ` · ${lesson.estimatedMinutes} min` : ''}
                                </span>
                                <p
                                  className={`mt-0.5 text-sm ${
                                    isSelected
                                      ? 'font-bold text-[#0D6E6B]'
                                      : 'font-medium text-[#172B3A]'
                                  }`}
                                >
                                  {lesson.title}
                                </p>
                              </div>
                              {isCompleted && (
                                <CheckCircle2
                                  className="mt-1 h-4 w-4 shrink-0 text-[#159A96]"
                                  aria-label="Completed"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </aside>

                  <section className="lg:col-span-8" aria-label="Selected lesson reader">
                    <KnowledgeLessonReader
                      selectedLesson={selectedLesson}
                      lessons={lessons}
                      lessonDetailLoading={lessonDetailLoading}
                      completedLessonIds={completedLessonIds}
                      checkedMicroTasks={checkedMicroTasks}
                      onToggleMicroTask={(taskKey) =>
                        setCheckedMicroTasks((prev) => ({
                          ...prev,
                          [taskKey]: !prev[taskKey],
                        }))
                      }
                      onSelectLesson={(lessonId) => handleOpenLesson(lessonId, false)}
                      onMarkComplete={handleMarkLessonComplete}
                      onSimplifyLesson={handleSimplifyLesson}
                      lessonSimplifying={lessonSimplifying}
                      lessonSimplification={lessonSimplification}
                      lessonActionNotice={lessonActionNotice}
                      onStartQuiz={handleStartQuiz}
                      audioEnabled={audioEnabled}
                      speechSynthesis={speechSynthesis}
                    />
                  </section>
                </div>
              </div>
            )}

            {/* 3. VISUAL COMMUNICATION CARDS TAB */}
            {activeTab === 'cards' && (
              <section className="space-y-5" aria-labelledby="visual-cards-heading">
                <div className="flex flex-col justify-between gap-4 border-b border-[#E1E8ED] pb-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 id="visual-cards-heading" className="text-xl font-bold text-[#172B3A]">
                      Visual Communication Cards
                    </h2>
                    <p className="mt-0.5 text-sm text-[#516170]">
                      Display or play trilingual phrases in English, Kannada, and Hindi.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center gap-1.5 rounded-lg border border-[#CBD6DF] bg-[#FFFFFF] px-3 py-1.5">
                      <Languages className="h-4 w-4 text-[#159A96]" aria-hidden="true" />
                      <select
                        value={cardLanguage}
                        onChange={(e) => handleCardsLanguageChange(e.target.value)}
                        aria-label="Select card display language"
                        className="bg-transparent text-xs font-semibold text-[#172B3A] focus:outline-none sm:text-sm"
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
                      className="ab-input rounded-lg px-3 py-1.5 text-xs font-semibold sm:text-sm"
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
                    className="rounded-lg border border-[#E8B8B4] bg-[#FDF0EF] px-4 py-3 text-sm font-semibold text-[#9E2A22]"
                    role="alert"
                  >
                    {cardsError}
                  </div>
                )}

                {audioEnabled &&
                  speechSynthesis.isSupported &&
                  speechSynthesis.speechError && (
                    <div
                      role="alert"
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[#E6CFA0] border-l-4 border-l-[#8A5300] bg-[#FEF6E6] px-4 py-3 text-xs text-[#172B3A] sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5300]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-bold text-[#8A5300]">
                            {cardLanguageLabel} Speech Playback Issue
                          </p>
                          <p className="mt-0.5 leading-relaxed text-[#516170]">
                            {speechSynthesis.speechError}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          speechSynthesis.clearSpeechError();
                          const updatedVoices = speechSynthesis.refreshVoices();
                          if (updatedVoices.length > 0 && speechSynthesis.hasVoiceForLanguage(cardSpeechLocale)) {
                            setCardSpeechNotice(
                              `${cardLanguageLabel} (${cardSpeechLocale}) speech voice is ready.`
                            );
                          }
                        }}
                        className="ab-btn-secondary inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                      >
                        <RefreshCw className="h-3.5 w-3.5 text-[#245B85]" aria-hidden="true" />
                        <span>Retry</span>
                      </button>
                    </div>
                  )}

                {cardSpeechNotice && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-lg border border-[#A8DFD8] bg-[#DDF3F0]/75 px-4 py-2 text-xs font-semibold text-[#0D6E6B]"
                  >
                    {cardSpeechNotice}
                  </div>
                )}

                {cardsLoading ? (
                  <div className="flex items-center gap-2 py-8 text-sm text-[#516170]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#159A96]" aria-hidden="true" />
                    <span>Loading visual communication cards...</span>
                  </div>
                ) : cards.length === 0 ? (
                  <div className="ab-card rounded-xl p-8 text-center">
                    <p className="text-sm font-semibold text-[#172B3A]">
                      No visual cards found for this category filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCardsCategoryChange('all')}
                      className="ab-btn-secondary mt-3 rounded-lg px-4 py-2 text-xs font-semibold"
                    >
                      Show All Cards
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {cards.map((card) => {
                      const Icon = CARD_ICON_MAP[card.iconName] || MessageSquare;
                      const knText = card.translations?.kn;
                      const hiText = card.translations?.hi;
                      const isCardSpeaking =
                        speakingCardId === card.id && speechSynthesis.isSpeaking;
                      const speechPayload = getCardSpeechPayload(card, cardLanguage);
                      const hasTranslatedText = Boolean(
                        speechPayload.text && speechPayload.text.trim()
                      );

                      return (
                        <article
                          key={card.id}
                          className="ab-card flex flex-col justify-between rounded-xl p-5"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#DDF3F0] text-[#0D6E6B]">
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <div className="flex items-center gap-1.5">
                                {isCardSpeaking && (
                                  <span className="rounded-md bg-[#DDF3F0] px-2 py-0.5 text-[11px] font-semibold text-[#0D6E6B]">
                                    Speaking
                                  </span>
                                )}
                                <span className="rounded-md bg-[#F3F6F8] px-2.5 py-0.5 text-[11px] font-semibold text-[#637381]">
                                  {card.category}
                                </span>
                              </div>
                            </div>

                            <h3 className="mt-3.5 text-base font-bold text-[#172B3A]">
                              {card.text}
                            </h3>

                            <div className="mt-2.5 space-y-1 text-xs text-[#516170]">
                              {knText && (
                                <p>
                                  <span className="font-semibold text-[#0D6E6B]">KN:</span> {knText}
                                </p>
                              )}
                              {hiText && (
                                <p>
                                  <span className="font-semibold text-[#0D6E6B]">HI:</span> {hiText}
                                </p>
                              )}
                            </div>

                            <p className="mt-2.5 text-xs leading-relaxed text-[#637381]">
                              {card.description}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={
                              !audioEnabled ||
                              !speechSynthesis.isSupported ||
                              !hasTranslatedText
                            }
                            aria-pressed={isCardSpeaking}
                            aria-label={
                              isCardSpeaking
                                ? `Stop speaking "${card.text}" in ${cardLanguageLabel}`
                                : `Speak "${card.text}" in ${cardLanguageLabel}`
                            }
                            onClick={() => handleSpeakCard(card)}
                            className={`mt-4 inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold disabled:opacity-50 ${
                              isCardSpeaking ? 'ab-btn-soft' : 'ab-btn-secondary'
                            }`}
                          >
                            {isCardSpeaking ? (
                              <>
                                <Square className="h-3.5 w-3.5 text-[#0D6E6B]" aria-hidden="true" />
                                <span>Stop ({cardLanguage.toUpperCase()})</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-4 w-4 text-[#159A96]" aria-hidden="true" />
                                <span>Speak ({cardLanguage.toUpperCase()})</span>
                              </>
                            )}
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
              <KnowledgeQuizSection
                quizzes={quizzes}
                activeQuiz={activeQuiz}
                quizLoading={quizLoading}
                quizAnswers={quizAnswers}
                setQuizAnswers={setQuizAnswers}
                quizSubmitting={quizSubmitting}
                quizResult={quizResult}
                quizError={quizError}
                onStartQuiz={handleStartQuiz}
                onSubmitQuiz={handleSubmitQuiz}
                onRetryQuiz={handleRetryQuiz}
                lessons={lessons}
                practiceLessonId={practiceLessonId}
                setPracticeLessonId={setPracticeLessonId}
                practiceTopic={practiceTopic}
                setPracticeTopic={setPracticeTopic}
                practiceCount={practiceCount}
                setPracticeCount={setPracticeCount}
                practiceLoading={practiceLoading}
                practiceError={practiceError}
                practiceData={practiceData}
                practiceSelections={practiceSelections}
                setPracticeSelections={setPracticeSelections}
                onGeneratePractice={handleGeneratePractice}
              />
            )}

            {/* 5. AI ASSISTANT & SIMPLIFIER TAB */}
            {activeTab === 'assistant' && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <section className="ab-card rounded-xl p-6" aria-labelledby="ai-ask-heading">
                  <h2 id="ai-ask-heading" className="text-lg font-bold text-[#172B3A]">
                    AI Learning Assistant
                  </h2>
                  <p className="mt-1 text-sm text-[#516170]">
                    Ask questions about Indian Sign Language learning, hospital communication, or study pacing.
                  </p>

                  <form onSubmit={handleAskSubmit} className="mt-4 space-y-3.5">
                    <div>
                      <label htmlFor="ai-ask-topic" className="block text-xs font-semibold text-[#172B3A]">
                        Topic (Optional)
                      </label>
                      <input
                        id="ai-ask-topic"
                        type="text"
                        value={askTopic}
                        onChange={(e) => setAskTopic(e.target.value)}
                        placeholder="e.g., Indian Sign Language, Registration"
                        className="ab-input mt-1 w-full rounded-lg px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="ai-ask-question" className="block text-xs font-semibold text-[#172B3A]">
                        Your Question
                      </label>
                      <textarea
                        id="ai-ask-question"
                        rows={4}
                        maxLength={1000}
                        value={askQuestion}
                        onChange={(e) => setAskQuestion(e.target.value)}
                        placeholder="Ask how to practice ISL calmly or communicate at a clinic desk..."
                        className="ab-input mt-1 w-full rounded-lg p-3 text-sm"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <select
                        value={askLanguage}
                        onChange={(e) => setAskLanguage(e.target.value)}
                        aria-label="Response language"
                        className="ab-input rounded-lg px-3 py-2 text-xs font-semibold sm:text-sm"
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
                        className="ab-btn-primary inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60"
                      >
                        {askLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Send className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>{askLoading ? 'Thinking...' : 'Ask Assistant'}</span>
                      </button>
                    </div>
                  </form>

                  {askError && (
                    <div
                      className="mt-4 rounded-lg border border-[#E8B8B4] bg-[#FDF0EF] px-4 py-2.5 text-xs font-semibold text-[#9E2A22]"
                      role="alert"
                    >
                      {askError}
                    </div>
                  )}

                  {askResult && (
                    <div
                      className={`mt-5 space-y-3 rounded-xl border p-4 ${
                        askResult.emergencyEscalated
                          ? 'border-[#E8B8B4] bg-[#FDF0EF]'
                          : 'border-[#A8DFD8] bg-[#DDF3F0]'
                      }`}
                    >
                      <p className="text-sm font-semibold leading-relaxed text-[#172B3A]">
                        {askResult.answer}
                      </p>

                      {askResult.keySteps?.length > 0 && (
                        <ol className="space-y-1.5 text-sm text-[#172B3A]">
                          {askResult.keySteps.map((step, i) => (
                            <li key={step} className="flex gap-2">
                              <span className="font-mono text-xs font-bold text-[#0D6E6B]">
                                {i + 1}.
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      )}

                      {askResult.safetyNotice && (
                        <p className="text-xs text-[#516170]">{askResult.safetyNotice}</p>
                      )}
                    </div>
                  )}
                </section>

                <section className="ab-card rounded-xl p-6" aria-labelledby="ai-simplify-heading">
                  <h2 id="ai-simplify-heading" className="text-lg font-bold text-[#172B3A]">
                    Plain-Language Text Simplifier
                  </h2>
                  <p className="mt-1 text-sm text-[#516170]">
                    Convert dense educational or clinical text into clear numbered steps.
                  </p>

                  <form onSubmit={handleSimplifySubmit} className="mt-4 space-y-3.5">
                    <div>
                      <label htmlFor="ai-simplify-mode" className="block text-xs font-semibold text-[#172B3A]">
                        Backend Endpoint
                      </label>
                      <select
                        id="ai-simplify-mode"
                        value={simplifyEndpointMode}
                        onChange={(e) => setSimplifyEndpointMode(e.target.value)}
                        className="ab-input mt-1 w-full rounded-lg px-3 py-2 text-xs font-semibold sm:text-sm"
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
                      <label htmlFor="ai-simplify-input" className="block text-xs font-semibold text-[#172B3A]">
                        Text to Simplify
                      </label>
                      <textarea
                        id="ai-simplify-input"
                        rows={4}
                        maxLength={2000}
                        value={simplifyInput}
                        onChange={(e) => setSimplifyInput(e.target.value)}
                        placeholder="Paste instructions here..."
                        className="ab-input mt-1 w-full rounded-lg p-3 text-sm"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <select
                        value={simplifyLanguage}
                        onChange={(e) => setSimplifyLanguage(e.target.value)}
                        aria-label="Simplified output language"
                        className="ab-input rounded-lg px-3 py-2 text-xs font-semibold sm:text-sm"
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
                        className="ab-btn-primary inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60"
                      >
                        {simplifyLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>{simplifyLoading ? 'Simplifying...' : 'Simplify Text'}</span>
                      </button>
                    </div>
                  </form>

                  {simplifyError && (
                    <div
                      className="mt-4 rounded-lg border border-[#E8B8B4] bg-[#FDF0EF] px-4 py-2.5 text-xs font-semibold text-[#9E2A22]"
                      role="alert"
                    >
                      {simplifyError}
                    </div>
                  )}

                  {simplifyResult && (
                    <div className="mt-5 space-y-2.5 rounded-xl border border-[#A8DFD8] bg-[#DDF3F0] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6B]">
                          Simplified Output
                        </span>
                        <button
                          type="button"
                          disabled={!audioEnabled || !speechSynthesis.isSupported}
                          onClick={() => speechSynthesis.speak(simplifyResult.simplifiedText)}
                          className="ab-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold disabled:opacity-50"
                        >
                          <Volume2 className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
                          <span>Read Aloud</span>
                        </button>
                      </div>
                      <p className="whitespace-pre-line text-sm leading-relaxed text-[#172B3A]">
                        {simplifyResult.simplifiedText}
                      </p>
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* 6. PROGRESS & PREFERENCES TAB */}
            {activeTab === 'preferences' && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <section className="lg:col-span-7" aria-labelledby="pref-heading">
                  <div className="ab-card rounded-xl p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E1E8ED] pb-4">
                      <div>
                        <h2 id="pref-heading" className="text-lg font-bold text-[#172B3A]">
                          Accessibility &amp; Learning Preferences
                        </h2>
                        <p className="mt-1 text-xs text-[#516170]">
                          Optional, non-diagnostic preferences synced with your session.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => applySupportPreset('adhd')}
                          className="ab-btn-secondary rounded-lg px-3 py-1.5 text-xs font-semibold"
                        >
                          Bite-Sized Preset
                        </button>
                        <button
                          type="button"
                          onClick={() => applySupportPreset('autism')}
                          className="ab-btn-secondary rounded-lg px-3 py-1.5 text-xs font-semibold"
                        >
                          Sensory-Calm Preset
                        </button>
                      </div>
                    </div>

                    {prefDraft && (
                      <form onSubmit={handleSavePreferences} className="mt-4 space-y-5">
                        <div className="divide-y divide-[#E1E8ED] border-b border-[#E1E8ED]">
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
                              desc: 'Show optional focus timer and micro-task checklists',
                            },
                            {
                              key: 'visualInstructions',
                              label: 'Visual Instructions',
                              desc: 'Display predictable step structures and visual cues',
                            },
                          ].map((toggle) => {
                            const checked = Boolean(prefDraft[toggle.key]);
                            return (
                              <label
                                key={toggle.key}
                                className="flex cursor-pointer items-center justify-between gap-4 py-3"
                              >
                                <div>
                                  <span className="block text-sm font-semibold text-[#172B3A]">
                                    {toggle.label}
                                  </span>
                                  <span className="block text-xs text-[#516170]">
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
                                  className="h-4 w-4 accent-[#245B85]"
                                />
                              </label>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="pref-language"
                              className="block text-xs font-semibold text-[#172B3A]"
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
                              className="ab-input mt-1 w-full rounded-lg px-3 py-2 text-sm font-medium"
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
                              className="block text-xs font-semibold text-[#172B3A]"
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
                              className="ab-input mt-1 w-full rounded-lg px-3 py-2 text-sm font-medium"
                            >
                              <option value="standard">Standard</option>
                              <option value="bite-sized">Bite-sized (ADHD-friendly)</option>
                              <option value="step-by-step">Step-by-step (Autism-friendly)</option>
                            </select>
                          </div>
                        </div>

                        {prefError && (
                          <div
                            className="rounded-lg border border-[#E8B8B4] bg-[#FDF0EF] px-4 py-2.5 text-xs font-semibold text-[#9E2A22]"
                            role="alert"
                          >
                            {prefError}
                          </div>
                        )}

                        {prefSuccess && (
                          <div
                            className="rounded-lg border border-[#A8DFD8] bg-[#DDF3F0] px-4 py-2.5 text-xs font-semibold text-[#0D6E6B]"
                            role="status"
                          >
                            {prefSuccess}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={prefSaving}
                          className="ab-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold disabled:opacity-60"
                        >
                          {prefSaving ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>{prefSaving ? 'Saving...' : 'Save Preferences'}</span>
                        </button>
                      </form>
                    )}
                  </div>
                </section>

                {/* Real Backend Progress History */}
                <section className="lg:col-span-5" aria-labelledby="progress-history-heading">
                  <div className="ab-card rounded-xl p-6">
                    <h2 id="progress-history-heading" className="text-lg font-bold text-[#172B3A]">
                      Progress Log
                    </h2>
                    <p className="mt-0.5 text-xs text-[#637381]">
                      Real session records &middot; {completedCount} of {totalLessonsCount || 0} completed ({progressPct}%)
                    </p>

                    <div className="mt-5 space-y-6">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#516170]">
                          Completed Lessons ({completedCount})
                        </h3>
                        {(progress?.completedLessons || []).length === 0 ? (
                          <p className="mt-2 text-xs text-[#637381]">
                            No lessons marked complete yet.
                          </p>
                        ) : (
                          <ul className="mt-2 divide-y divide-[#E1E8ED] border-y border-[#E1E8ED]">
                            {progress.completedLessons.map((item) => {
                              const matched = lessons.find((l) => l.id === item.lessonId);
                              return (
                                <li
                                  key={item.lessonId}
                                  className="flex items-center justify-between py-2.5 text-xs font-medium text-[#172B3A]"
                                >
                                  <span>{matched?.title || item.lessonId}</span>
                                  <CheckCircle2
                                    className="h-4 w-4 shrink-0 text-[#159A96]"
                                    aria-hidden="true"
                                  />
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#516170]">
                          Quiz Attempts ({progress?.quizAttempts?.length || 0})
                        </h3>
                        {(progress?.quizAttempts || []).length === 0 ? (
                          <p className="mt-2 text-xs text-[#637381]">
                            No quiz attempts recorded yet.
                          </p>
                        ) : (
                          <ul className="mt-2 divide-y divide-[#E1E8ED] border-y border-[#E1E8ED]">
                            {progress.quizAttempts
                              .slice()
                              .reverse()
                              .slice(0, 6)
                              .map((attempt, idx) => (
                                <li
                                  key={`${attempt.quizId}-${attempt.recordedAt}-${idx}`}
                                  className="flex items-center justify-between py-2.5 text-xs font-medium text-[#172B3A]"
                                >
                                  <span>{attempt.quizId}</span>
                                  <span className="font-semibold text-[#0D6E6B]">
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
