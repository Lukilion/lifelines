import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  Droplets,
  FileUp,
  Flame,
  HeartPulse,
  Languages,
  Leaf,
  MapPin,
  Menu,
  Moon,
  Pill,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  DayHistorySummary,
  PlanConfig,
  RoutineDatabaseState,
  StepCompletion,
  StepItem,
  SymptomLog,
} from '../types/routine';
import {
  calculateCurrentDayNumber,
  generateCalendarIcs,
  getEffectiveStepTime,
} from '../data/routineStore';
import { AppLanguage, AppTheme, UI_STRINGS, URDU_STEPS_BY_ID } from '../data/i18n';
import { RoomInspectorView } from './RoomInspectorView';
import { DesktopRoute, Sidebar } from './Sidebar';

interface LifeLinesAppProps {
  isNativeMobile: boolean;
  language: AppLanguage;
  theme: AppTheme;
  dbState: RoutineDatabaseState;
  plan: PlanConfig;
  selectedDay: number;
  steps: StepItem[];
  completions: StepCompletion[];
  symptomLog: SymptomLog | null;
  summaries: DayHistorySummary[];
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onSelectDay: (day: number) => void;
  onToggleCompletion: (dayNumber: number, stepId: number, completed: boolean) => void;
  onSaveSymptom: (input: {
    dayNumber: number;
    painScore: number;
    notes: string | null;
  }) => void;
  onUpdatePlan: (plan: PlanConfig) => void;
  onResetData: () => void;
  onImportData: (state: RoutineDatabaseState) => void;
}

type MobileTab = 'splash' | 'steps' | 'care' | 'history' | 'times' | 'settings';
type CareSubView = 'care' | 'history' | 'times' | 'settings';
type StepFilter = 'all' | 'pending' | 'done';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isRoutineDatabaseState(value: unknown): value is RoutineDatabaseState {
  if (!isRecord(value)) return false;
  const { planConfigs, steps, completions, symptoms } = value;
  if (
    !Array.isArray(planConfigs) ||
    planConfigs.length === 0 ||
    !Array.isArray(steps) ||
    !Array.isArray(completions) ||
    !Array.isArray(symptoms)
  ) {
    return false;
  }

  const validPlan = planConfigs.every(
    (plan) =>
      isRecord(plan) &&
      Number.isInteger(plan.id) &&
      typeof plan.startDate === 'string' &&
      (plan.durationDays === 45 || plan.durationDays === 50) &&
      typeof plan.isActive === 'boolean' &&
      (plan.stepTimeOverrides === null || isRecord(plan.stepTimeOverrides))
  );
  const validSteps = steps.every(
    (step) =>
      isRecord(step) &&
      Number.isInteger(step.stepId) &&
      typeof step.title === 'string' &&
      typeof step.time === 'string' &&
      Array.isArray(step.ingredientsEnglish) &&
      step.ingredientsEnglish.every((item) => typeof item === 'string') &&
      Array.isArray(step.ingredientsLocal) &&
      step.ingredientsLocal.every((item) => typeof item === 'string') &&
      (step.prepNote === null || typeof step.prepNote === 'string') &&
      typeof step.isActive === 'boolean'
  );
  const validCompletions = completions.every(
    (completion) =>
      isRecord(completion) &&
      Number.isInteger(completion.dayNumber) &&
      Number.isInteger(completion.stepId) &&
      typeof completion.completed === 'boolean' &&
      typeof completion.completedAt === 'string'
  );
  const validSymptoms = symptoms.every(
    (symptom) =>
      isRecord(symptom) &&
      Number.isInteger(symptom.id) &&
      Number.isInteger(symptom.dayNumber) &&
      typeof symptom.painScore === 'number' &&
      (symptom.notes === null || typeof symptom.notes === 'string') &&
      typeof symptom.recordedAt === 'string'
  );

  return validPlan && validSteps && validCompletions && validSymptoms;
}

function formatDateForDay(startDate: string, dayNumber: number, language: AppLanguage): string {
  const [y, m, d] = startDate.split('-').map(Number);
  const dt = new Date(y || 2026, (m || 1) - 1, (d || 1) + (dayNumber - 1));
  return dt.toLocaleDateString(language === 'ur' ? 'ur-PK' : undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function formatDisplayTime(hhmm: string, amLabel: string, pmLabel: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return hhmm;
  const suffix = h >= 12 ? pmLabel : amLabel;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${suffix}`;
}

function StepGlyph({ stepNumber, completed }: { stepNumber: number; completed: boolean }) {
  const icons = [Droplets, Leaf, Sun, Sparkles, Flame, HeartPulse, Pill, Activity, Moon];
  const Icon = icons[(stepNumber - 1) % icons.length];

  return (
    <span
      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all ${
        completed
          ? 'bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white shadow-[0_6px_14px_rgba(0,152,216,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)]'
          : 'bg-gradient-to-br from-[#E7F8FD] to-[#CFEBF7] dark:from-[#13324D] dark:to-[#0C243B] text-[#0094D4] dark:text-[#38D6F5] shadow-[inset_2px_2px_5px_rgba(148,184,210,0.45),inset_-2px_-2px_5px_rgba(255,255,255,0.9)] dark:shadow-[inset_2px_2px_6px_rgba(2,10,18,0.65),inset_-2px_-2px_5px_rgba(62,140,196,0.18)]'
      }`}
    >
      {completed ? <Check className="w-5 h-5 stroke-[2.8]" /> : <Icon className="w-5 h-5" />}
    </span>
  );
}

export const LifeLinesApp: React.FC<LifeLinesAppProps> = ({
  isNativeMobile,
  language,
  theme,
  dbState,
  plan,
  selectedDay,
  steps,
  completions,
  symptomLog,
  summaries,
  onToggleLanguage,
  onToggleTheme,
  onSelectDay,
  onToggleCompletion,
  onSaveSymptom,
  onUpdatePlan,
  onResetData,
  onImportData,
}) => {
  const t = UI_STRINGS[language];
  const isUrdu = language === 'ur';

  const [mobileTab, setMobileTab] = useState<MobileTab>('splash');
  const [desktopRoute, setDesktopRoute] = useState<DesktopRoute>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [stepFilter, setStepFilter] = useState<StepFilter>('all');
  const [expandedStepId, setExpandedStepId] = useState<number | null>(null);
  const [openAccordion, setOpenAccordion] = useState<'plan' | 'checkin' | null>('checkin');
  const [painDraft, setPainDraft] = useState<number>(symptomLog?.painScore ?? 3);
  const [notesDraft, setNotesDraft] = useState<string>(symptomLog?.notes ?? '');
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(true);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [backupMessageIsError, setBackupMessageIsError] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const toastTimerRef = useRef<number | null>(null);
  const stepsListRef = useRef<HTMLDivElement | null>(null);
  const importFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timerId = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timerId);
  }, []);

  useEffect(() => {
    setPainDraft(symptomLog?.painScore ?? 3);
    setNotesDraft(symptomLog?.notes ?? '');
  }, [selectedDay, symptomLog]);

  // Support Android hardware back button in Capacitor & browser back on mobile
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.history.state?.lifelinesTab) {
      window.history.replaceState({ lifelinesTab: 'splash' }, '');
    }
    const handlePopState = (event: PopStateEvent) => {
      const targetTab = event.state?.lifelinesTab as MobileTab | undefined;
      if (
        targetTab === 'splash' ||
        targetTab === 'steps' ||
        targetTab === 'care' ||
        targetTab === 'history' ||
        targetTab === 'times' ||
        targetTab === 'settings'
      ) {
        setMobileTab(targetTab);
      } else {
        setMobileTab('splash');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateMobileTab = (nextTab: MobileTab) => {
    setMobileTab((prev) => {
      if (prev !== nextTab && typeof window !== 'undefined') {
        window.history.pushState({ lifelinesTab: nextTab }, '');
      }
      return nextTab;
    });
  };

  const triggerToast = (msg: string) => {
    setSavedToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setSavedToast(null), 2400);
  };

  const dayCompletions = useMemo(() => {
    const map = new Map<number, boolean>();
    completions
      .filter((c) => c.dayNumber === selectedDay)
      .forEach((c) => map.set(c.stepId, c.completed));
    return map;
  }, [completions, selectedDay]);

  const completedCount = useMemo(
    () => steps.filter((s) => dayCompletions.get(s.stepId) === true).length,
    [steps, dayCompletions]
  );

  const nextPendingStep = useMemo(
    () => steps.find((s) => dayCompletions.get(s.stepId) !== true) ?? null,
    [steps, dayCompletions]
  );

  const currentDayNumber = calculateCurrentDayNumber(plan);
  const activeSteps = useMemo(() => steps.filter((step) => step.isActive), [steps]);
  const summariesByDay = useMemo(
    () => new Map(summaries.map((day) => [day.dayNumber, day])),
    [summaries]
  );
  const currentDayDoneIds = useMemo(
    () =>
      new Set(
        completions
          .filter(
            (completion) =>
              completion.dayNumber === currentDayNumber && completion.completed
          )
          .map((completion) => completion.stepId)
      ),
    [completions, currentDayNumber]
  );
  const overdueSteps = useMemo(() => {
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    return steps.filter((step) => {
      if (!step.isActive || currentDayDoneIds.has(step.stepId)) return false;
      const [hours, minutes] = getEffectiveStepTime(step, plan).split(':').map(Number);
      return Number.isFinite(hours) && Number.isFinite(minutes) && hours * 60 + minutes < nowMinutes;
    });
  }, [currentDayDoneIds, now, plan, steps]);

  const handleDesktopNavigate = (route: DesktopRoute) => {
    setDesktopRoute(route);
    if (route !== 'today' && route !== 'logs') setSearchQuery('');
  };

  const getStepLocalized = (step: StepItem) => {
    if (isUrdu && URDU_STEPS_BY_ID[step.stepId]) {
      const ur = URDU_STEPS_BY_ID[step.stepId];
      return {
        title: ur.title,
        ingredients: ur.ingredients,
        prepNote: ur.prepNote,
      };
    }
    return {
      title: step.title,
      ingredients: step.ingredientsEnglish,
      prepNote: step.prepNote ?? '',
    };
  };

  const filteredSteps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return steps.filter((s) => {
      const isDone = dayCompletions.get(s.stepId) === true;
      if (stepFilter === 'pending' && isDone) return false;
      if (stepFilter === 'done' && !isDone) return false;
      if (!q) return true;
      const effectiveTime = getEffectiveStepTime(s, plan);
      const ur = URDU_STEPS_BY_ID[s.stepId];
      return (
        s.title.toLowerCase().includes(q) ||
        s.ingredientsEnglish.join(' ').toLowerCase().includes(q) ||
        s.ingredientsLocal.join(' ').toLowerCase().includes(q) ||
        (ur &&
          (ur.title.toLowerCase().includes(q) ||
            ur.ingredients.join(' ').toLowerCase().includes(q))) ||
        effectiveTime.includes(q)
      );
    });
  }, [steps, searchQuery, stepFilter, dayCompletions, plan]);

  const formattedDate = formatDateForDay(plan.startDate, selectedDay, language);
  const progressPct = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  const handleSavePain = () => {
    onSaveSymptom({
      dayNumber: selectedDay,
      painScore: painDraft,
      notes: notesDraft.trim() || null,
    });
    triggerToast(t.toastSavedPain(selectedDay, painDraft));
  };

  const handleDurationSwitch = (days: 45 | 50) => {
    onUpdatePlan({ ...plan, durationDays: days });
    triggerToast(t.toastSwitchedCycle(days));
  };

  const handleStepTimeOverride = (stepId: number, newTime: string) => {
    if (!newTime) return;
    onUpdatePlan({
      ...plan,
      stepTimeOverrides: {
        ...(plan.stepTimeOverrides ?? {}),
        [stepId]: newTime,
      },
    });
    triggerToast(t.toastUpdatedTime(stepId));
  };

  const handleExportCalendar = () => {
    const ics = generateCalendarIcs(plan, steps);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `LifeLines-${plan.durationDays}Day-Routine.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerToast(t.toastExportedCalendar);
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(dbState, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `LifeLines-backup-${now.toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBackupMessageIsError(false);
    setBackupMessage('Backup downloaded.');
  };

  const handleImportBackup = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (!window.confirm('Importing this backup replaces the data currently stored on this device. Continue?')) {
      input.value = '';
      return;
    }

    setBackupMessage(null);
    setBackupMessageIsError(false);
    try {
      const importedValue: unknown = JSON.parse(await file.text());
      if (!isRoutineDatabaseState(importedValue)) {
        throw new Error('The selected file is not a valid Life Lines data backup.');
      }
      onImportData(importedValue);
      setBackupMessage('Backup restored to this device.');
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : 'The backup could not be read.';
      setBackupMessageIsError(true);
      setBackupMessage(`Import failed: ${reason}`);
    } finally {
      input.value = '';
    }
  };

  const handleConfirmReset = () => {
    onResetData();
    setShowResetModal(false);
    triggerToast(t.toastResetDone);
  };

  // Shared Neomorphic Surface Utility Classes (Light + Dark paired)
  const phoneShellClass =
    'bg-gradient-to-b from-[#FAFBFD] via-[#EEF2F7] to-[#E3E9F2] dark:from-[#10253B] dark:via-[#0C1D30] dark:to-[#081524] text-[#0D3559] dark:text-[#F0F7FF]';
  const raisedButtonClass =
    'bg-[#EEF2F7] dark:bg-[#132C46] text-[#0D3559] dark:text-[#E8F4FF] shadow-[4px_4px_10px_#CBD6E4,-4px_-4px_10px_#FFFFFF] dark:shadow-[4px_4px_10px_rgba(2,9,17,0.75),-3px_-3px_8px_rgba(52,118,175,0.18)] active:scale-95 transition-all';
  const recessedWellClass =
    'bg-gradient-to-b from-[#DCE4EE] to-[#EFF3F8] dark:from-[#081524] dark:to-[#10243A] shadow-[inset_4px_4px_8px_rgba(164,184,206,0.55),inset_-4px_-4px_8px_rgba(255,255,255,0.9)] dark:shadow-[inset_4px_4px_10px_rgba(2,8,16,0.8),inset_-3px_-3px_8px_rgba(48,112,168,0.16)]';
  const raisedCardClass =
    'bg-gradient-to-b from-[#FAFBFD] to-[#E6EDF5] dark:from-[#142F4B] dark:to-[#0E2238] shadow-[6px_6px_14px_rgba(162,184,206,0.45),-5px_-5px_12px_rgba(255,255,255,0.95)] dark:shadow-[6px_6px_16px_rgba(2,8,16,0.72),-4px_-4px_12px_rgba(52,120,178,0.14)]';
  const completedCardClass =
    'bg-gradient-to-b from-[#EEF8FC] to-[#E1F1F8] dark:from-[#0C263D] dark:to-[#091D30] shadow-[inset_3px_3px_7px_rgba(146,182,208,0.45),inset_-3px_-3px_7px_rgba(255,255,255,0.95)] dark:shadow-[inset_3px_3px_8px_rgba(2,8,16,0.75),inset_-3px_-3px_7px_rgba(45,120,175,0.18)]';

  const renderUtilityControls = () => (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onToggleLanguage}
        aria-label={isUrdu ? 'Switch to English' : 'اردو میں تبدیل کریں'}
        className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 ${raisedButtonClass}`}
      >
        <Languages className="w-3.5 h-3.5 text-[#0082C8] dark:text-[#38D6F5]" />
        <span className={isUrdu ? 'font-sans' : 'font-urdu text-sm leading-none'}>
          {isUrdu ? 'EN' : 'اردو'}
        </span>
      </button>
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${raisedButtonClass}`}
      >
        {theme === 'dark' ? (
          <Sun className="w-4 h-4 text-[#38D6F5]" />
        ) : (
          <Moon className="w-4 h-4 text-[#0082C8]" />
        )}
      </button>
    </div>
  );

  // =========================================================================
  // PANEL 1: SPLASH / WELCOME & PLAN LAUNCHER (Sample Image Phone 1)
  // =========================================================================
  const renderSplashPanel = () => (
    <div
      className={`flex min-h-screen w-full flex-col justify-between relative overflow-hidden pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] ${phoneShellClass}`}
    >
      {/* Top Bar */}
      <div className="px-5 pt-5 flex items-center justify-between gap-2 relative z-10">
        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-[0_6px_16px_rgba(0,152,216,0.2)]">
          <img src="./lifelines-icon.png" alt="" className="w-8 h-8 object-contain" />
        </div>
        {renderUtilityControls()}
      </div>

      {/* Brand logo */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center relative z-10 py-5">
        <img
          src="./lifelines-logo.png"
          alt={t.appName}
          className="my-4 w-[min(72vw,300px)] max-h-[300px] object-contain"
        />

        <p
          className={`text-[#5B7088] dark:text-[#9CB7D2] max-w-[260px] ${
            isUrdu ? 'text-sm leading-[2.1]' : 'text-xs leading-relaxed'
          }`}
        >
          {t.splashTagline}
        </p>

        {/* Clean Unboxed Live Progress Metadata */}
        <p className="mt-3 font-mono text-xs font-bold text-[#0082C8] dark:text-[#38D6F5] tabular-nums">
          {t.dayProgress(selectedDay, plan.durationDays, completedCount, steps.length)} ({progressPct}%)
        </p>

        {/* Friendly Next-Up Hint */}
        {nextPendingStep ? (
          <div className="mt-3 text-center max-w-[255px]">
            <p className="text-[11px] font-semibold text-[#5B7088] dark:text-[#8EB0CE]">
              {t.nextUpLabel} ·{' '}
              <span className="font-mono tabular-nums text-[#0D3559] dark:text-[#E8F4FF]">
                {formatDisplayTime(getEffectiveStepTime(nextPendingStep, plan), t.amLabel, t.pmLabel)}
              </span>
            </p>
            <p
              className={`font-bold text-[#0D3559] dark:text-[#F0F7FF] truncate ${
                isUrdu ? 'text-sm leading-[2]' : 'text-xs mt-0.5'
              }`}
            >
              {getStepLocalized(nextPendingStep).title}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-xs font-bold text-[#0082C8] dark:text-[#38D6F5]">
            {t.allStepsDoneTitle}
          </p>
        )}
      </div>

      {/* Bottom Curved Cyan Wave Drawer */}
      <div className="relative pt-9 pb-7 px-6 bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] rounded-t-[44px] shadow-[0_-10px_28px_rgba(0,130,200,0.25)]">
        <button
          type="button"
          onClick={() => navigateMobileTab('steps')}
          className={`w-full min-h-[48px] py-3.5 px-5 rounded-full bg-gradient-to-b from-[#FFFFFF] via-[#F4F7FB] to-[#DCE5F0] text-[#0D3559] font-extrabold shadow-[0_10px_24px_rgba(6,74,116,0.28),inset_0_2px_2px_#FFFFFF] active:scale-[0.98] transition-transform ${
            isUrdu ? 'text-base leading-[1.8]' : 'text-sm tracking-[0.08em]'
          }`}
        >
          {t.continueDay(selectedDay)}
        </button>

        <div className="mt-4 text-center">
          <p className="text-[11px] text-white/90">
            {t.activeCycleLabel(plan.durationDays)}
          </p>
          <button
            type="button"
            onClick={() => handleDurationSwitch(plan.durationDays === 45 ? 50 : 45)}
            className="mt-1 text-xs font-bold text-white underline underline-offset-4 hover:opacity-90"
          >
            {t.switchCycle(plan.durationDays === 45 ? 50 : 45)}
          </button>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // SHARED CURVED CYAN ARCH HEADER (Sample Image Phones 2 & 3)
  // =========================================================================
  const renderArchedHeader = (options: {
    onBack?: () => void;
    onMenu?: () => void;
    showRightUtility?: boolean;
  }) => (
    <header className="relative shrink-0">
      <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2">
        {options.onBack ? (
          <button
            type="button"
            onClick={options.onBack}
            aria-label={t.backToCare}
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${raisedButtonClass}`}
          >
            {isUrdu ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        ) : (
          <div className="w-10 h-10 shrink-0" />
        )}

        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-[0_5px_14px_rgba(0,152,216,0.2)] shrink-0">
          <img src="./lifelines-icon.png" alt="" className="w-8 h-8 object-contain" />
        </div>

        {options.showRightUtility ? (
          renderUtilityControls()
        ) : options.onMenu ? (
          <button
            type="button"
            onClick={options.onMenu}
            aria-label={t.settingsTitle}
            className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00E5F5] to-[#0082C8] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(0,145,212,0.35)] active:scale-95 transition-transform shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>
        ) : (
          <div className="w-10 h-10 shrink-0" />
        )}
      </div>

      {/* Signature Curved Cyan Arch Ribbon */}
      <div className="mx-3 h-7 rounded-t-[28px] bg-gradient-to-r from-[#00E5F5] via-[#00B2DC] to-[#0082C8] relative overflow-hidden">
        <div className="absolute inset-x-0 -bottom-3 h-6 bg-[#F6F9FC] dark:bg-[#0F243A] rounded-t-[100%]" />
      </div>
    </header>
  );

  // =========================================================================
  // SHARED 5-ICON NEOMORPHIC BOTTOM DOCK (Sample Image Phones 2 & 3)
  // =========================================================================
  const renderBottomDock = (
    activeKey: 'history' | 'care' | 'steps' | 'times' | 'settings',
    onSelect: (key: 'history' | 'care' | 'steps' | 'times' | 'settings') => void,
    isFixed: boolean
  ) => (
    <nav
      aria-label="App navigation"
      className={
        isFixed
          ? 'fixed bottom-0 inset-x-0 px-4 pt-2 pb-[calc(0.65rem+env(safe-area-inset-bottom))] bg-gradient-to-t from-[#E3E9F2] via-[#EEF2F7]/95 to-transparent dark:from-[#071320] dark:via-[#0B1C2E]/95 backdrop-blur-md z-30'
          : 'px-4 pb-4 pt-2 shrink-0'
      }
    >
      <div
        className={`max-w-md mx-auto h-15 px-3 rounded-full flex items-center justify-between ${raisedCardClass}`}
      >
        <button
          type="button"
          onClick={() => onSelect('history')}
          aria-label={t.navHistory}
          title={t.navHistory}
          className={`min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors ${
            activeKey === 'history'
              ? 'text-[#0082C8] dark:text-[#00E5F5]'
              : 'text-[#54B8DC] dark:text-[#4C89AD] hover:text-[#0082C8]'
          }`}
        >
          <Activity className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onSelect('care')}
          aria-label={t.navCare}
          title={t.navCare}
          className={`min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors ${
            activeKey === 'care'
              ? 'text-[#0082C8] dark:text-[#00E5F5]'
              : 'text-[#54B8DC] dark:text-[#4C89AD] hover:text-[#0082C8]'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
        </button>

        {/* Centered Glowing Cyan Circular Medallion Button */}
        <button
          type="button"
          onClick={() => onSelect('steps')}
          aria-label={t.navSteps}
          title={t.navSteps}
          className="w-13 h-13 -mt-5 rounded-full bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(0,152,216,0.48),inset_0_1px_2px_rgba(255,255,255,0.65)] active:scale-95 transition-transform"
        >
          <Wallet className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onSelect('times')}
          aria-label={t.quickTimes}
          title={t.quickTimes}
          className={`min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors ${
            activeKey === 'times'
              ? 'text-[#0082C8] dark:text-[#00E5F5]'
              : 'text-[#54B8DC] dark:text-[#4C89AD] hover:text-[#0082C8]'
          }`}
        >
          <Bell className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onSelect('settings')}
          aria-label={t.navSettings}
          title={t.navSettings}
          className={`min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors ${
            activeKey === 'settings'
              ? 'text-[#0082C8] dark:text-[#00E5F5]'
              : 'text-[#54B8DC] dark:text-[#4C89AD] hover:text-[#0082C8]'
          }`}
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );

  // =========================================================================
  // PANEL 2 CONTENT: DAILY 9 STEPS CHECKLIST (Sample Image Phone 2)
  // =========================================================================
  const renderStepsContent = () => (
    <div ref={stepsListRef} className="space-y-3.5">
      {/* Day Switcher & Progress */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2
            className={`font-extrabold text-[#0D3559] dark:text-[#F0F7FF] truncate ${
              isUrdu ? 'text-xl leading-[1.8]' : 'text-lg leading-tight'
            }`}
          >
            {t.dayRoutineTitle(selectedDay)}
          </h2>
          <p className="text-xs text-[#5B7088] dark:text-[#93B4D2] font-mono tabular-nums">
            {formattedDate} · {t.doneCount(completedCount, steps.length)}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectDay(Math.max(1, selectedDay - 1))}
            disabled={selectedDay <= 1}
            aria-label="Previous day"
            className={`w-10 h-10 rounded-full disabled:opacity-40 flex items-center justify-center ${raisedButtonClass}`}
          >
            {isUrdu ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => onSelectDay(Math.min(plan.durationDays, selectedDay + 1))}
            disabled={selectedDay >= plan.durationDays}
            aria-label="Next day"
            className={`w-10 h-10 rounded-full disabled:opacity-40 flex items-center justify-center ${raisedButtonClass}`}
          >
            {isUrdu ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Recessed Soft-Silver Pill Search Bar */}
      <div className={`flex items-center gap-2 px-4 py-2.5 rounded-full ${recessedWellClass}`}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className={`w-full bg-transparent font-medium text-[#0D3559] dark:text-[#F0F7FF] placeholder:text-[#6B8299] dark:placeholder:text-[#7699BA] focus:outline-none ${
            isUrdu ? 'text-sm leading-[1.8]' : 'text-xs'
          }`}
        />
        <Search className="w-4 h-4 text-[#0D3559] dark:text-[#8FB8DA] shrink-0" />
      </div>

      {/* Simple Filter Buttons (All / To Do / Done) */}
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: 'all', label: t.filterAll },
            { id: 'pending', label: t.filterPending },
            { id: 'done', label: t.filterDone },
          ] as const
        ).map((item) => {
          const active = stepFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setStepFilter(item.id)}
              className={`min-h-[38px] rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                active
                  ? 'bg-gradient-to-r from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white shadow-[0_5px_12px_rgba(0,130,200,0.32)]'
                  : raisedButtonClass
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Pearlescent Step Cards */}
      <div className="space-y-3">
        {filteredSteps.length === 0 ? (
          <div className={`p-5 rounded-[22px] text-center text-xs text-[#5B7088] dark:text-[#93B4D2] ${recessedWellClass}`}>
            {t.noStepsFound}
          </div>
        ) : (
          filteredSteps.map((step) => {
            const isDone = dayCompletions.get(step.stepId) === true;
            const isExpanded = expandedStepId === step.stepId;
            const localized = getStepLocalized(step);
            const effectiveTime = getEffectiveStepTime(step, plan);

            return (
              <div
                key={step.stepId}
                className={`rounded-[22px] transition-all overflow-hidden ${
                  isDone ? completedCardClass : raisedCardClass
                }`}
              >
                <div className="p-3.5 flex items-center gap-3">
                  {/* Left: 1-tap Completion Glyph */}
                  <button
                    type="button"
                    onClick={() => onToggleCompletion(selectedDay, step.stepId, !isDone)}
                    aria-label={isDone ? t.markIncomplete : t.markComplete}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0 active:scale-95 transition-transform"
                  >
                    <StepGlyph stepNumber={step.stepId} completed={isDone} />
                  </button>

                  {/* Center: Step Title & Ingredients (tap to expand details) */}
                  <button
                    type="button"
                    onClick={() => setExpandedStepId(isExpanded ? null : step.stepId)}
                    className="flex-1 min-w-0 text-start"
                  >
                    <p
                      className={`font-bold truncate ${
                        isDone
                          ? 'text-[#0073B1] dark:text-[#55C9F0] line-through'
                          : 'text-[#0D3559] dark:text-[#F0F7FF]'
                      } ${isUrdu ? 'text-base leading-[1.9]' : 'text-sm'}`}
                    >
                      {localized.title}
                    </p>
                    <p
                      className={`text-[#5B7088] dark:text-[#93B4D2] truncate ${
                        isUrdu ? 'text-xs leading-[1.9]' : 'text-[11px] mt-0.5'
                      }`}
                    >
                      {localized.ingredients.join(' · ')}
                    </p>
                  </button>

                  {/* Right: Bold Time + Expand Chevron */}
                  <button
                    type="button"
                    onClick={() => setExpandedStepId(isExpanded ? null : step.stepId)}
                    aria-label="Toggle step instructions"
                    className="text-end shrink-0 flex flex-col items-end justify-center min-h-[44px] ps-1"
                  >
                    <span className="font-mono text-xs font-extrabold text-[#0D3559] dark:text-[#F0F7FF] tabular-nums whitespace-nowrap">
                      {formatDisplayTime(effectiveTime, t.amLabel, t.pmLabel)}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#0088C8] dark:text-[#38D6F5] mt-0.5">
                      <span>{isDone ? t.doneBadge : t.stepLabel(step.stepId)}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      )}
                    </span>
                  </button>
                </div>

                {/* Expanded Step Instructions & Big Friendly Action Button */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-[#D6E1EE] dark:border-[#1E3B5A] space-y-3">
                    <div>
                      <p className="text-[11px] font-bold text-[#0082C8] dark:text-[#38D6F5]">
                        {t.ingredientsHeading}
                      </p>
                      <p
                        className={`text-[#0D3559] dark:text-[#E5F2FF] ${
                          isUrdu ? 'text-sm leading-[2.1]' : 'text-xs mt-1 leading-relaxed'
                        }`}
                      >
                        {localized.ingredients.join(' · ')}
                      </p>
                    </div>
                    {localized.prepNote && (
                      <div>
                        <p className="text-[11px] font-bold text-[#0082C8] dark:text-[#38D6F5]">
                          {t.prepNoteHeading}
                        </p>
                        <p
                          className={`text-[#5B7088] dark:text-[#A4C1DC] ${
                            isUrdu ? 'text-sm leading-[2.1]' : 'text-xs mt-1 leading-relaxed'
                          }`}
                        >
                          {localized.prepNote}
                        </p>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleCompletion(selectedDay, step.stepId, !isDone)}
                      className={`w-full min-h-[44px] py-2.5 rounded-full text-xs font-extrabold transition-all active:scale-[0.98] ${
                        isDone
                          ? raisedButtonClass
                          : 'bg-gradient-to-r from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white shadow-[0_6px_16px_rgba(0,130,200,0.32)]'
                      }`}
                    >
                      {isDone ? t.markIncomplete : t.markComplete}
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  // =========================================================================
  // PANEL 3 CONTENT: CARE PROFILE, ACCORDIONS & QUICK ACTIONS (Phone 3)
  // =========================================================================
  const renderCareProfileContent = (onNavigateSub: (view: CareSubView) => void) => (
    <div className="space-y-4 pt-1">
      {/* Centered Sculpted Circular Medallion */}
      <div className="flex flex-col items-center text-center">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#C4D0DF] via-[#F2F6FB] to-[#FFFFFF] dark:from-[#06101B] dark:via-[#122942] dark:to-[#1C3D5E] p-2.5 shadow-[10px_10px_22px_rgba(154,180,204,0.5),-8px_-8px_18px_rgba(255,255,255,0.95)] dark:shadow-[10px_10px_24px_rgba(0,0,0,0.72),-6px_-6px_16px_rgba(45,115,175,0.16)] flex items-center justify-center">
          <div className="w-full h-full rounded-full bg-gradient-to-br from-[#FFFFFF] to-[#E3ECF5] dark:from-[#0D2136] dark:to-[#081625] shadow-[inset_4px_4px_10px_rgba(164,186,210,0.4),inset_-4px_-4px_10px_#FFFFFF] dark:shadow-[inset_4px_4px_10px_rgba(2,8,16,0.75),inset_-4px_-4px_10px_rgba(48,118,175,0.16)] flex items-center justify-center text-[#00A8D8] dark:text-[#38D6F5]">
            <ShieldCheck className="w-10 h-10" />
          </div>
        </div>
        <h2
          className={`mt-2.5 font-extrabold text-[#0D3559] dark:text-[#F0F7FF] ${
            isUrdu ? 'text-xl leading-[1.8]' : 'text-lg'
          }`}
        >
          {t.careProfileTitle}
        </h2>
        <p className="text-xs text-[#5B7088] dark:text-[#93B4D2] font-mono tabular-nums">
          {t.cycleSubtitle(selectedDay, plan.durationDays, completedCount, steps.length)}
        </p>
        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0088C8] dark:text-[#38D6F5]">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>{t.offlineReadyLabel}</span>
        </p>
      </div>

      {/* 2 Recessed Soft-Silver Expandable Pill Accordions */}
      <div className="space-y-3">
        {/* Accordion 1: Cycle Plan (45 / 50 Days + Start Date) */}
        <div className={`rounded-[24px] overflow-hidden ${recessedWellClass}`}>
          <button
            type="button"
            onClick={() => setOpenAccordion(openAccordion === 'plan' ? null : 'plan')}
            className="w-full min-h-[48px] px-5 py-3 flex items-center justify-between text-start gap-2"
          >
            <span className="text-xs font-extrabold text-[#0D3559] dark:text-[#F0F7FF]">
              {t.cycleDurationTitle(plan.durationDays)}
            </span>
            {openAccordion === 'plan' ? (
              <ChevronUp className="w-4 h-4 text-[#0D3559] dark:text-[#9BC4E2] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#0D3559] dark:text-[#9BC4E2] shrink-0" />
            )}
          </button>
          {openAccordion === 'plan' && (
            <div className="px-5 pb-4 pt-1 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                {([45, 50] as const).map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => handleDurationSwitch(days)}
                    className={`min-h-[42px] py-2 rounded-full text-xs font-extrabold transition-all ${
                      plan.durationDays === days
                        ? 'bg-gradient-to-r from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white shadow-[0_6px_14px_rgba(0,130,200,0.3)]'
                        : raisedButtonClass
                    }`}
                  >
                    {t.daysOption(days)}
                  </button>
                ))}
              </div>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#5B7088] dark:text-[#93B4D2]">
                  {t.startDateLabel}
                </span>
                <input
                  type="date"
                  value={plan.startDate}
                  onChange={(e) => {
                    if (e.target.value) {
                      onUpdatePlan({ ...plan, startDate: e.target.value });
                      triggerToast(t.toastUpdatedStart);
                    }
                  }}
                  className="mt-1.5 w-full min-h-[42px] px-4 py-2 rounded-full bg-white/85 dark:bg-[#132C46] text-xs font-mono text-[#0D3559] dark:text-[#F0F7FF] border border-[#D4DFEC] dark:border-[#23486E]"
                />
              </label>
            </div>
          )}
        </div>

        {/* Accordion 2: Daily Pain Check-In (1-10 Quick Tap Numbers + Notes) */}
        <div className={`rounded-[24px] overflow-hidden ${recessedWellClass}`}>
          <button
            type="button"
            onClick={() => setOpenAccordion(openAccordion === 'checkin' ? null : 'checkin')}
            className="w-full min-h-[48px] px-5 py-3 flex items-center justify-between text-start gap-2"
          >
            <span className="text-xs font-extrabold text-[#0D3559] dark:text-[#F0F7FF]">
              {t.painCheckInTitle(symptomLog?.painScore ?? null)}
            </span>
            {openAccordion === 'checkin' ? (
              <ChevronUp className="w-4 h-4 text-[#0D3559] dark:text-[#9BC4E2] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#0D3559] dark:text-[#9BC4E2] shrink-0" />
            )}
          </button>
          {openAccordion === 'checkin' && (
            <div className="px-5 pb-4 pt-1 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#5B7088] dark:text-[#93B4D2]">
                <span>{t.painMild}</span>
                <span className="font-mono text-sm font-extrabold text-[#0082C8] dark:text-[#38D6F5] tabular-nums">
                  {painDraft} / 10
                </span>
                <span>{t.painSevere}</span>
              </div>

              {/* Easy 1-10 Tappable Number Row */}
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPainDraft(num)}
                    className={`min-h-[36px] rounded-xl font-mono text-xs font-extrabold tabular-nums transition-all ${
                      painDraft === num
                        ? 'bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white shadow-[0_4px_10px_rgba(0,130,200,0.35)]'
                        : 'bg-white/75 dark:bg-[#132C46] text-[#0D3559] dark:text-[#D9ECFF]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>

              <textarea
                rows={2}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder={t.notesPlaceholder}
                className={`w-full px-3.5 py-2 rounded-2xl bg-white/85 dark:bg-[#132C46] text-[#0D3559] dark:text-[#F0F7FF] placeholder:text-[#7C92A8] dark:placeholder:text-[#6F93B5] border border-[#D4DFEC] dark:border-[#23486E] focus:outline-none ${
                  isUrdu ? 'text-sm leading-[1.9]' : 'text-xs'
                }`}
              />
              <button
                type="button"
                onClick={handleSavePain}
                className="w-full min-h-[44px] py-2.5 rounded-full bg-gradient-to-r from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white text-xs font-extrabold shadow-[0_6px_14px_rgba(0,130,200,0.32)] active:scale-[0.98] transition-transform"
              >
                {t.saveCheckIn}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3 Circular Neomorphic Cyan Quick-Action Medallions (Sample Image Phone 3) */}
      <div className="grid grid-cols-3 gap-3 pt-2">
        {[
          { label: t.quickHistory, icon: Calendar, target: 'history' as const },
          { label: t.quickTimes, icon: Clock, target: 'times' as const },
          { label: t.quickSettings, icon: Settings, target: 'settings' as const },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.target}
              type="button"
              onClick={() => onNavigateSub(item.target)}
              className="flex flex-col items-center gap-2 group"
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FFFFFF] to-[#DFE7F1] dark:from-[#1A3959] dark:to-[#0C1E31] p-2.5 shadow-[6px_6px_14px_rgba(154,180,204,0.5),-5px_-5px_12px_#FFFFFF] dark:shadow-[6px_6px_16px_rgba(0,0,0,0.68),-4px_-4px_12px_rgba(48,118,175,0.16)] flex items-center justify-center group-active:scale-95 transition-transform">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white flex items-center justify-center shadow-[0_4px_10px_rgba(0,140,205,0.35)]">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <span className="text-xs font-bold text-[#0D3559] dark:text-[#E8F4FF] whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  // =========================================================================
  // SUB-VIEW: DAY HISTORY
  // =========================================================================
  const renderHistoryContent = (
    onPickDay: (dayNumber: number) => void,
    onBack?: () => void,
    filterQuery = ''
  ) => {
    const normalizedQuery = filterQuery.trim().toLocaleLowerCase();
    const visibleSummaries = summaries.filter((day) => {
      if (!normalizedQuery) return true;
      return [
        `day ${day.dayNumber}`,
        formatDateForDay(plan.startDate, day.dayNumber, language),
        day.symptomLog?.notes ?? '',
        day.symptomLog ? String(day.symptomLog.painScore) : '',
      ].some((value) => value.toLocaleLowerCase().includes(normalizedQuery));
    });

    return (
      <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className={`font-extrabold text-[#0D3559] dark:text-[#F0F7FF] ${isUrdu ? 'text-xl leading-[1.8]' : 'text-lg'}`}>
            {t.historyTitle}
          </h2>
          <p className="text-xs text-[#5B7088] dark:text-[#93B4D2]">{t.historySubtitle}</p>
        </div>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className={`px-3.5 min-h-[38px] rounded-full text-xs font-bold whitespace-nowrap ${raisedButtonClass}`}
          >
            {t.backToCare}
          </button>
        )}
      </div>

      {visibleSummaries.length === 0 ? (
        <div className={`p-6 rounded-[22px] text-center text-xs text-[#5B7088] dark:text-[#93B4D2] ${recessedWellClass}`}>
          {normalizedQuery && summaries.length > 0
            ? `No logs match "${filterQuery}".`
            : t.historyEmpty}
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleSummaries.slice(0, 30).map((day) => (
            <button
              key={day.dayNumber}
              type="button"
              onClick={() => onPickDay(day.dayNumber)}
              className={`w-full p-3.5 rounded-[20px] flex items-center justify-between text-start active:scale-[0.99] transition-transform ${raisedCardClass}`}
            >
              <div>
                <p className="text-sm font-extrabold text-[#0D3559] dark:text-[#F0F7FF]">
                  {t.dayRoutineTitle(day.dayNumber)}
                </p>
                <p className="text-[11px] text-[#5B7088] dark:text-[#93B4D2] font-mono">
                  {formatDateForDay(plan.startDate, day.dayNumber, language)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {day.symptomLog !== null && (
                  <span className="font-mono text-xs font-bold text-[#0082C8] dark:text-[#38D6F5] tabular-nums">
                    {t.painLabel(day.symptomLog.painScore)}
                  </span>
                )}
                <span className="font-mono text-xs font-extrabold text-[#0D3559] dark:text-[#F0F7FF] tabular-nums">
                  {day.completedCount}/{day.totalStepsCount}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
      </div>
    );
  };

  // =========================================================================
  // SUB-VIEW: CUSTOMIZE STEP TIMES
  // =========================================================================
  const renderEditTimesContent = (onBack?: () => void) => (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className={`font-extrabold text-[#0D3559] dark:text-[#F0F7FF] ${isUrdu ? 'text-xl leading-[1.8]' : 'text-lg'}`}>
            {t.editTimesTitle}
          </h2>
          <p className="text-xs text-[#5B7088] dark:text-[#93B4D2]">{t.editTimesSubtitle}</p>
        </div>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className={`px-3.5 min-h-[38px] rounded-full text-xs font-bold whitespace-nowrap ${raisedButtonClass}`}
          >
            {t.backToCare}
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        {steps.map((step) => {
          const localized = getStepLocalized(step);
          const effectiveTime = getEffectiveStepTime(step, plan);
          return (
            <div
              key={step.stepId}
              className={`p-3 rounded-[20px] flex items-center justify-between gap-3 ${raisedCardClass}`}
            >
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-[#0082C8] dark:text-[#38D6F5]">
                  {t.stepLabel(step.stepId)}
                </p>
                <p
                  className={`font-bold text-[#0D3559] dark:text-[#F0F7FF] truncate ${
                    isUrdu ? 'text-sm leading-[1.9]' : 'text-xs'
                  }`}
                >
                  {localized.title}
                </p>
              </div>
              <input
                type="time"
                value={effectiveTime}
                onChange={(e) => handleStepTimeOverride(step.stepId, e.target.value)}
                aria-label={`${localized.title} time`}
                className="min-h-[40px] px-3 py-1.5 rounded-full bg-white/85 dark:bg-[#0D2136] text-xs font-mono font-bold text-[#0D3559] dark:text-[#F0F7FF] border border-[#D4DFEC] dark:border-[#23486E] shrink-0"
              />
            </div>
          );
        })}
      </div>
    </div>
  );

  // =========================================================================
  // SUB-VIEW: SETTINGS (Urdu + Dark/Light + Reminders + Calendar + Reset)
  // =========================================================================
  const renderSettingsContent = (onBack?: () => void, onOpenSplash?: () => void) => (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className={`font-extrabold text-[#0D3559] dark:text-[#F0F7FF] ${isUrdu ? 'text-xl leading-[1.8]' : 'text-lg'}`}>
          {t.settingsTitle}
        </h2>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className={`px-3.5 min-h-[38px] rounded-full text-xs font-bold whitespace-nowrap ${raisedButtonClass}`}
          >
            {t.backToCare}
          </button>
        )}
      </div>

      <div className={`p-4 rounded-[22px] space-y-4 ${raisedCardClass}`}>
        {/* Language Toggle (English / Urdu Noori Nastaleeq) */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#0D3559] dark:text-[#F0F7FF]">{t.languageLabel}</p>
            <p className="text-[11px] text-[#5B7088] dark:text-[#93B4D2]">{t.languageDesc}</p>
          </div>
          <button
            type="button"
            onClick={onToggleLanguage}
            className="min-h-[40px] px-4 rounded-full bg-gradient-to-r from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white text-xs font-extrabold shadow-[0_4px_12px_rgba(0,130,200,0.3)] whitespace-nowrap shrink-0"
          >
            {isUrdu ? 'English' : 'اردو'}
          </button>
        </div>

        {/* Light / Dark Mode Toggle */}
        <div className="pt-3.5 border-t border-[#D6E1EE] dark:border-[#1E3B5A] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#0D3559] dark:text-[#F0F7FF]">{t.themeLabel}</p>
            <p className="text-[11px] text-[#5B7088] dark:text-[#93B4D2]">{t.themeDesc}</p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${raisedButtonClass}`}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[#38D6F5]" />
                <span>{t.lightMode}</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#0082C8]" />
                <span>{t.darkMode}</span>
              </>
            )}
          </button>
        </div>

        {/* Daily Reminders Toggle */}
        <div className="pt-3.5 border-t border-[#D6E1EE] dark:border-[#1E3B5A] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#0D3559] dark:text-[#F0F7FF]">{t.remindersLabel}</p>
            <p className="text-[11px] text-[#5B7088] dark:text-[#93B4D2]">
              {t.remindersDesc(plan.durationDays)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setRemindersEnabled((prev) => {
                const next = !prev;
                triggerToast(next ? t.toastRemindersOn : t.toastRemindersOff);
                return next;
              });
            }}
            aria-label={t.remindersLabel}
            className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
              remindersEnabled
                ? 'bg-gradient-to-r from-[#00C8E8] to-[#0082C8]'
                : 'bg-[#CBD6E4] dark:bg-[#23415F]'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                remindersEnabled
                  ? isUrdu
                    ? '-translate-x-5'
                    : 'translate-x-5'
                  : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Calendar Export (.ics) */}
        <div className="pt-3.5 border-t border-[#D6E1EE] dark:border-[#1E3B5A] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#0D3559] dark:text-[#F0F7FF]">
              {t.calendarExportLabel}
            </p>
            <p className="text-[11px] text-[#5B7088] dark:text-[#93B4D2]">
              {t.calendarExportDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCalendar}
            className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${raisedButtonClass}`}
          >
            <Download className="w-3.5 h-3.5 text-[#0082C8] dark:text-[#38D6F5]" />
            <span>{t.exportButton}</span>
          </button>
        </div>

        {/* Return to Launch Screen (mobile) */}
        {onOpenSplash && (
          <div className="pt-3.5 border-t border-[#D6E1EE] dark:border-[#1E3B5A] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#0D3559] dark:text-[#F0F7FF]">
                {t.launchScreenLabel}
              </p>
              <p className="text-[11px] text-[#5B7088] dark:text-[#93B4D2]">
                {t.launchScreenDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenSplash}
              className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${raisedButtonClass}`}
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#0082C8] dark:text-[#38D6F5]" />
              <span>{t.openLabel}</span>
            </button>
          </div>
        )}

        {/* Reset Progress */}
        <div className="pt-3.5 border-t border-[#D6E1EE] dark:border-[#1E3B5A] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#0D3559] dark:text-[#F0F7FF]">{t.resetLabel}</p>
            <p className="text-[11px] text-[#5B7088] dark:text-[#93B4D2]">{t.resetDesc}</p>
          </div>
          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 whitespace-nowrap shrink-0 ${raisedButtonClass}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.resetButton}</span>
          </button>
        </div>
      </div>
    </div>
  );

  const desktopCardClass =
    'rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]';

  const renderDashboardView = () => {
    const doneCount = currentDayDoneIds.size;
    const dailyPercent =
      activeSteps.length > 0 ? Math.round((doneCount / activeSteps.length) * 100) : 0;
    const cyclePercent = Math.round((currentDayNumber / plan.durationDays) * 100);
    const trackedDayCount = summaries.filter(
      (day) =>
        day.dayNumber <= currentDayNumber &&
        (day.completedCount > 0 || day.symptomLog !== null)
    ).length;
    const nextStep = activeSteps.find((step) => !currentDayDoneIds.has(step.stepId));

    return (
      <div className="space-y-5">
        <section className={`${desktopCardClass} overflow-hidden`}>
          <div className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(220px,0.7fr)] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                Your routine today
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                Day {currentDayNumber} of {plan.durationDays}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {formatDateForDay(plan.startDate, currentDayNumber, language)} · {doneCount} of{' '}
                {activeSteps.length} steps completed
              </p>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C34AFD] via-[#D860FD] to-[#FF82F3] transition-[width]"
                  style={{ width: `${dailyPercent}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">{dailyPercent}% of today's routine</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-500">Next step</p>
              {nextStep ? (
                <>
                  <p className="mt-2 font-semibold text-slate-900">{nextStep.title}</p>
                  <p className="mt-1 font-mono text-xs text-slate-500">
                    {formatDisplayTime(
                      getEffectiveStepTime(nextStep, plan),
                      t.amLabel,
                      t.pmLabel
                    )}
                  </p>
                </>
              ) : (
                <p className="mt-2 font-semibold text-slate-900">{t.allStepsDoneTitle}</p>
              )}
              <button
                type="button"
                onClick={() => handleDesktopNavigate('today')}
                className="mt-4 inline-flex min-h-9 items-center gap-2 rounded-lg bg-[#FBF4FF] px-3 text-xs font-semibold text-[#7223A0] transition hover:bg-[#F6E8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/60"
              >
                Open today's steps <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              label: 'Cycle progress',
              value: `${currentDayNumber}/${plan.durationDays}`,
              detail: `${cyclePercent}% through this cycle`,
              route: 'plan' as const,
            },
            {
              label: 'Steps today',
              value: `${doneCount}/${activeSteps.length}`,
              detail: `${dailyPercent}% complete`,
              route: 'today' as const,
            },
            {
              label: 'Days with activity',
              value: String(trackedDayCount),
              detail: 'Based on saved logs and steps',
              route: 'logs' as const,
            },
          ].map((stat) => (
            <button
              key={stat.label}
              type="button"
              onClick={() => handleDesktopNavigate(stat.route)}
              className={`${desktopCardClass} min-h-28 p-4 text-start transition hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/50`}
            >
              <p className="text-xs font-medium text-slate-500">{stat.label}</p>
              <p className="mt-2 text-xl font-bold tabular-nums text-slate-900">{stat.value}</p>
              <p className="mt-1 text-[11px] text-slate-400">{stat.detail}</p>
            </button>
          ))}
        </div>

        <section className={`${desktopCardClass} p-5`}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Quick access</h2>
              <p className="mt-1 text-xs text-slate-500">Pick up where you left off.</p>
            </div>
            <span className="rounded-full bg-[#FBF4FF] px-2.5 py-1 text-[10px] font-semibold text-[#8B2EB4]">
              Offline ready
            </span>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {([
              ['plan', `${plan.durationDays}-Day Plan`],
              ['calendar', 'Calendar schedule'],
              ['backup', 'Back up local data'],
            ] as const).map(([route, label]) => (
              <button
                key={route}
                type="button"
                onClick={() => handleDesktopNavigate(route)}
                className="flex min-h-10 items-center justify-between rounded-xl border border-slate-100 px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/50"
              >
                {label}
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  };

  const renderPlanView = () => (
    <section className={`${desktopCardClass} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {plan.durationDays}-Day Routine Plan
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Select a day to open its routine. Logged completion counts are shown below.
          </p>
        </div>
        <p className="text-xs font-medium text-slate-500">
          Started {formatDateForDay(plan.startDate, 1, language)}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-7 lg:grid-cols-8 xl:grid-cols-10">
        {Array.from({ length: plan.durationDays }, (_, index) => index + 1).map((dayNumber) => {
          const summary = summariesByDay.get(dayNumber);
          const isCurrentDay = dayNumber === currentDayNumber;
          const isSelectedDay = dayNumber === selectedDay;
          return (
            <button
              key={dayNumber}
              type="button"
              onClick={() => {
                onSelectDay(dayNumber);
                setSearchQuery('');
                handleDesktopNavigate('today');
              }}
              aria-label={`Open day ${dayNumber}, ${summary?.completedCount ?? 0} steps complete`}
              aria-current={isSelectedDay ? 'date' : undefined}
              className={`flex min-h-[76px] flex-col items-center justify-center rounded-xl border px-1 py-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/60 ${
                isSelectedDay
                  ? 'border-[#C34AFD]/40 bg-[#FBF4FF] text-[#7223A0]'
                  : isCurrentDay
                    ? 'border-slate-300 bg-slate-50 text-slate-900'
                    : 'border-slate-100 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className="text-xs font-bold tabular-nums">{dayNumber}</span>
              <span className="mt-1 text-[9px] tabular-nums text-slate-400">
                {summary?.completedCount ?? 0}/{activeSteps.length}
              </span>
              {isCurrentDay && (
                <span className="mt-1 text-[8px] font-semibold uppercase tracking-wide text-[#9A3ABF]">
                  Today
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );

  const renderMissedView = () => (
    <section className={`${desktopCardClass} p-5 sm:p-6`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Missed &amp; Overdue</h2>
          <p className="mt-1 text-xs text-slate-500">
            Incomplete steps whose planned time has passed today.
          </p>
        </div>
        <span className="rounded-full bg-[#FCE9FA] px-2.5 py-1 text-xs font-bold tabular-nums text-[#A6289F]">
          {overdueSteps.length}
        </span>
      </div>
      {overdueSteps.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
          <p className="text-sm font-semibold text-slate-700">Nothing overdue</p>
          <p className="mt-1 text-xs text-slate-500">
            This list updates as today's scheduled step times pass.
          </p>
        </div>
      ) : (
        <div className="mt-5 divide-y divide-slate-100">
          {overdueSteps.map((step) => (
            <div
              key={step.stepId}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">{step.title}</p>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  Step {step.stepId} · {getEffectiveStepTime(step, plan)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleCompletion(currentDayNumber, step.stepId, true)}
                className="min-h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/50"
              >
                Mark complete
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  const renderCalendarView = () => (
    <div className="space-y-4">
      <section className={`${desktopCardClass} flex flex-wrap items-center justify-between gap-4 p-5`}>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Routine calendar</h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
            Your schedule stays on this device. Export an .ics file to add the routine blocks to a
            calendar app; Google account sync is not connected in this build.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCalendar}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#FBF4FF] px-4 text-xs font-semibold text-[#7223A0] transition hover:bg-[#F6E8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/60"
        >
          <Download className="h-4 w-4" />
          Export .ics
        </button>
      </section>

      <section className={`${desktopCardClass} p-5`}>
        <h3 className="text-sm font-bold text-slate-900">Upcoming routine blocks</h3>
        <div className="mt-3 divide-y divide-slate-100">
          {Array.from(
            { length: Math.min(7, plan.durationDays - currentDayNumber + 1) },
            (_, index) => currentDayNumber + index
          ).map((dayNumber) => (
            <button
              key={dayNumber}
              type="button"
              onClick={() => {
                onSelectDay(dayNumber);
                handleDesktopNavigate('today');
              }}
              className="flex w-full items-center justify-between gap-3 py-3 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/50"
            >
              <span>
                <span className="block text-xs font-semibold text-slate-800">
                  {formatDateForDay(plan.startDate, dayNumber, language)}
                </span>
                <span className="mt-1 block text-[11px] text-slate-500">
                  Day {dayNumber} · {activeSteps.length} scheduled steps
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );

  const renderAnalyticsView = () => {
    const eligibleCompletions = completions.filter(
      (completion) =>
        completion.completed &&
        completion.dayNumber <= currentDayNumber &&
        activeSteps.some((step) => step.stepId === completion.stepId)
    ).length;
    const expectedCompletions = currentDayNumber * activeSteps.length;
    const completionRate =
      expectedCompletions > 0
        ? Math.min(100, Math.round((eligibleCompletions / expectedCompletions) * 100))
        : 0;
    const painEntries = summaries
      .map((day) => day.symptomLog?.painScore)
      .filter((score): score is number => score !== undefined && score !== null);
    const averagePain =
      painEntries.length > 0
        ? (painEntries.reduce((total, score) => total + score, 0) / painEntries.length).toFixed(1)
        : '—';

    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: 'Step completion rate', value: `${completionRate}%` },
            { label: 'Steps completed', value: String(eligibleCompletions) },
            { label: 'Average pain check-in', value: averagePain },
          ].map((item) => (
            <section key={item.label} className={`${desktopCardClass} p-5`}>
              <p className="text-xs font-medium text-slate-500">{item.label}</p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">{item.value}</p>
            </section>
          ))}
        </div>
        <section className={`${desktopCardClass} p-5`}>
          <h2 className="text-sm font-bold text-slate-900">Recent check-ins</h2>
          {summaries.length === 0 ? (
            <p className="mt-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
              Analytics will appear as you record routine steps and daily check-ins.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {summaries.slice(0, 7).map((day) => (
                <button
                  key={day.dayNumber}
                  type="button"
                  onClick={() => {
                    onSelectDay(day.dayNumber);
                    handleDesktopNavigate('logs');
                  }}
                  className="flex w-full items-center justify-between gap-3 py-3 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/50"
                >
                  <span className="text-xs font-medium text-slate-700">
                    Day {day.dayNumber} · {day.completedCount}/{day.totalStepsCount} steps
                  </span>
                  <span className="text-xs tabular-nums text-slate-500">
                    {day.symptomLog ? `Pain ${day.symptomLog.painScore}/10` : 'No pain score'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  };

  const renderJournalView = () => {
    const journalEntries = summaries.filter((day) => day.symptomLog?.notes?.trim());
    return (
      <div className="space-y-4">
        <section className={`${desktopCardClass} p-5`}>
          <h2 className="text-sm font-bold text-slate-900">Today's reflection</h2>
          <p className="mt-1 text-xs text-slate-500">
            Notes are saved with the daily pain check-in and stay on this device.
          </p>
          <label className="mt-4 block text-xs font-semibold text-slate-600">
            Pain score: {painDraft}/10
            <input
              type="range"
              min="1"
              max="10"
              value={painDraft}
              onChange={(event) => setPainDraft(Number(event.target.value))}
              className="mt-2 block w-full accent-[#C34AFD]"
            />
          </label>
          <textarea
            rows={4}
            value={notesDraft}
            onChange={(event) => setNotesDraft(event.target.value)}
            placeholder={t.notesPlaceholder}
            className="mt-4 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#C34AFD]/60 focus:bg-white focus:ring-2 focus:ring-[#C34AFD]/15"
          />
          <button
            type="button"
            onClick={handleSavePain}
            className="mt-3 min-h-10 rounded-xl bg-[#FBF4FF] px-4 text-xs font-semibold text-[#7223A0] transition hover:bg-[#F6E8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/60"
          >
            Save reflection
          </button>
        </section>

        <section className={`${desktopCardClass} p-5`}>
          <h2 className="text-sm font-bold text-slate-900">Saved notes</h2>
          {journalEntries.length === 0 ? (
            <p className="mt-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
              No reflections saved yet.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {journalEntries.map((day) => (
                <button
                  key={day.dayNumber}
                  type="button"
                  onClick={() => {
                    onSelectDay(day.dayNumber);
                    handleDesktopNavigate('journal');
                  }}
                  className="w-full rounded-xl border border-slate-100 p-3 text-start transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/50"
                >
                  <span className="text-xs font-semibold text-slate-700">
                    Day {day.dayNumber} · {formatDateForDay(plan.startDate, day.dayNumber, language)}
                  </span>
                  <span className="mt-1 block whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                    {day.symptomLog?.notes}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  };

  const renderBackupView = () => (
    <div className="space-y-4">
      <section className={`${desktopCardClass} p-5`}>
        <h2 className="text-lg font-bold text-slate-900">Local backup</h2>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
          Export or restore your routine, step completions, and check-ins as a JSON file. Data stays
          local unless you move the backup yourself.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#FBF4FF] px-4 text-xs font-semibold text-[#7223A0] transition hover:bg-[#F6E8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/60"
          >
            <Download className="h-4 w-4" />
            Export backup
          </button>
          <button
            type="button"
            onClick={() => importFileRef.current?.click()}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/60"
          >
            <FileUp className="h-4 w-4" />
            Restore backup
          </button>
          <input
            ref={importFileRef}
            type="file"
            accept="application/json,.json"
            onChange={(event) => void handleImportBackup(event)}
            className="sr-only"
            aria-label="Select Life Lines JSON backup"
          />
        </div>
        {backupMessage && (
          <p
            role={backupMessageIsError ? 'alert' : 'status'}
            className={`mt-3 text-xs ${
              backupMessageIsError ? 'text-rose-700' : 'text-emerald-700'
            }`}
          >
            {backupMessage}
          </p>
        )}
      </section>
      <section className={`${desktopCardClass} p-5`}>
        <h2 className="mb-4 text-sm font-bold text-slate-900">Local database inspector</h2>
        <RoomInspectorView dbState={dbState} onResetData={onResetData} />
      </section>
    </div>
  );

  const renderHelpView = () => (
    <section className={`${desktopCardClass} max-w-3xl p-5 sm:p-6`}>
      <h2 className="text-lg font-bold text-slate-900">Quick guide</h2>
      <dl className="mt-4 divide-y divide-slate-100">
        <div className="py-3">
          <dt className="text-xs font-semibold text-slate-800">Search</dt>
          <dd className="mt-1 text-xs text-slate-500">
            Press <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono">/</kbd> to focus search. Search step names, saved notes, days, or page names.
          </dd>
        </div>
        <div className="py-3">
          <dt className="text-xs font-semibold text-slate-800">Offline data</dt>
          <dd className="mt-1 text-xs text-slate-500">
            Routine progress is stored locally on this device. Use Backup &amp; Data to export a copy.
          </dd>
        </div>
        <div className="py-3">
          <dt className="text-xs font-semibold text-slate-800">Calendar</dt>
          <dd className="mt-1 text-xs text-slate-500">
            Export an .ics schedule from Calendar Sync to import it into a calendar app.
          </dd>
        </div>
        <div className="py-3">
          <dt className="text-xs font-semibold text-slate-800">App version</dt>
          <dd className="mt-1 text-xs text-slate-500">Life Lines 1.0.0 · Desktop</dd>
        </div>
      </dl>
    </section>
  );

  const desktopPageMeta: Record<DesktopRoute, { title: string; description: string }> = {
    dashboard: { title: 'Dashboard', description: "A clear view of today's routine and your cycle." },
    today: { title: "Today's 9 Steps", description: 'Your time-blocked routine for the selected day.' },
    plan: { title: `${plan.durationDays}-Day Plan`, description: 'Browse the full cycle roadmap.' },
    logs: { title: 'Daily Logs', description: 'Review completion history and check-ins.' },
    alarms: { title: 'Alarms & Reminders', description: 'Review and adjust each routine step time.' },
    missed: { title: 'Missed & Overdue', description: 'See incomplete steps whose scheduled time passed.' },
    calendar: { title: 'Calendar Sync', description: 'Review upcoming blocks or export an .ics calendar.' },
    analytics: { title: 'Analytics', description: 'Progress totals from your locally saved routine.' },
    journal: { title: 'Journal & Notes', description: 'Write and revisit daily reflections.' },
    backup: { title: 'Backup & Data', description: 'Export local data or inspect stored records.' },
    settings: { title: t.settingsTitle, description: 'Preferences for language, theme, reminders, and data.' },
    help: { title: 'Help', description: 'Shortcuts and information about this offline app.' },
  };

  const renderDesktopRoute = () => {
    switch (desktopRoute) {
      case 'today':
        return renderStepsContent();
      case 'plan':
        return renderPlanView();
      case 'logs':
        return renderHistoryContent((dayNumber) => onSelectDay(dayNumber), undefined, searchQuery);
      case 'alarms':
        return (
          <div className="space-y-4">
            <section className={`${desktopCardClass} p-4 text-xs leading-relaxed text-slate-600`}>
              Step times are stored locally. This Windows build does not schedule operating-system
              background notifications; the reminder preference remains available in Settings.
            </section>
            <section className={`${desktopCardClass} p-5`}>
              {renderEditTimesContent()}
            </section>
          </div>
        );
      case 'missed':
        return renderMissedView();
      case 'calendar':
        return renderCalendarView();
      case 'analytics':
        return renderAnalyticsView();
      case 'journal':
        return renderJournalView();
      case 'backup':
        return renderBackupView();
      case 'settings':
        return renderSettingsContent(() => handleDesktopNavigate('dashboard'));
      case 'help':
        return renderHelpView();
      case 'dashboard':
      default:
        return renderDashboardView();
    }
  };

  // =========================================================================
  // RESET CONFIRMATION MODAL (In-App, Accessible, Light/Dark + Urdu)
  // =========================================================================
  const renderResetModal = () =>
    showResetModal ? (
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-5"
      >
        <div className={`w-full max-w-sm rounded-[28px] p-6 space-y-4 ${phoneShellClass} shadow-2xl`}>
          <h3 className={`font-extrabold text-[#0D3559] dark:text-[#F0F7FF] ${isUrdu ? 'text-xl leading-[1.8]' : 'text-lg'}`}>
            {t.resetConfirmTitle}
          </h3>
          <p className={`text-[#5B7088] dark:text-[#9CB7D2] ${isUrdu ? 'text-sm leading-[2]' : 'text-xs leading-relaxed'}`}>
            {t.resetConfirmBody}
          </p>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowResetModal(false)}
              className={`min-h-[42px] px-4 rounded-full text-xs font-bold ${raisedButtonClass}`}
            >
              {t.cancel}
            </button>
            <button
              type="button"
              onClick={handleConfirmReset}
              className="min-h-[42px] px-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-md"
            >
              {t.confirmReset}
            </button>
          </div>
        </div>
      </div>
    ) : null;

  // =========================================================================
  // MOBILE / .APK LAYOUT (Full-screen single phone experience)
  // =========================================================================
  const renderMobileExperience = () => {
    if (mobileTab === 'splash') {
      return renderSplashPanel();
    }

    return (
      <div
        className={`min-h-screen w-full flex flex-col relative pt-[env(safe-area-inset-top)] ${phoneShellClass}`}
      >
        {renderArchedHeader({
          onBack: () =>
            mobileTab === 'steps' ? navigateMobileTab('splash') : navigateMobileTab('steps'),
          showRightUtility: true,
        })}

        {savedToast && (
          <div className="mx-5 mb-2 px-4 py-2 rounded-full bg-[#0D3559] dark:bg-[#00B2DC] text-white dark:text-[#041524] text-xs font-bold text-center shadow-lg">
            {savedToast}
          </div>
        )}

        <main className="flex-1 overflow-y-auto px-4 pb-28 pt-1">
          {mobileTab === 'steps' && renderStepsContent()}
          {mobileTab === 'care' &&
            renderCareProfileContent((sub) => navigateMobileTab(sub))}
          {mobileTab === 'history' &&
            renderHistoryContent((dayNum) => {
              onSelectDay(dayNum);
              navigateMobileTab('steps');
            })}
          {mobileTab === 'times' && renderEditTimesContent()}
          {mobileTab === 'settings' &&
            renderSettingsContent(undefined, () => navigateMobileTab('splash'))}
        </main>

        {renderBottomDock(
          mobileTab,
          (key) => navigateMobileTab(key),
          true
        )}
      </div>
    );
  };

  // =========================================================================
  // DESKTOP / .EXE SIDEBAR SHELL
  // =========================================================================
  const renderDesktopExperience = () => {
    const page = desktopPageMeta[desktopRoute];

    return (
      <div className="hidden h-screen min-w-[1024px] overflow-hidden bg-[#F7F9FC] lg:flex dark:bg-[#071321]">
        <Sidebar
          activeRoute={desktopRoute}
          onNavigate={handleDesktopNavigate}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          missedCount={overdueSteps.length}
          cycleInfo={{ durationDays: plan.durationDays, currentDay: currentDayNumber }}
          steps={steps}
          summaries={summaries}
          onSelectDay={onSelectDay}
          onSelectStep={setExpandedStepId}
        />
        <main className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-[#F7F9FC] dark:bg-[#071321]">
          <header className="sticky top-0 z-20 flex min-h-[76px] shrink-0 items-center justify-between gap-5 border-b border-slate-200/80 bg-white/90 px-6 py-3 backdrop-blur-md dark:border-slate-700 dark:bg-[#0D1C2C]/95 xl:px-9">
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {page.title}
              </h1>
              <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                {page.description}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              {savedToast && (
                <div
                  role="status"
                  className="max-w-[260px] truncate rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {savedToast}
                </div>
              )}
              {renderUtilityControls()}
            </div>
          </header>
          <div className="w-full flex-1 px-5 py-6 sm:px-7 lg:px-8 xl:px-10">
            <div className="mx-auto w-full max-w-[1160px]">{renderDesktopRoute()}</div>
          </div>
        </main>
      </div>
    );
  };

  return (
    <div dir={isUrdu ? 'rtl' : 'ltr'} className={isUrdu ? 'font-urdu' : 'font-sans'}>
      {isNativeMobile ? (
        renderMobileExperience()
      ) : (
        <>
          <div className="lg:hidden">{renderMobileExperience()}</div>
          <div className="hidden lg:block">{renderDesktopExperience()}</div>
        </>
      )}
      {renderResetModal()}
    </div>
  );
};
