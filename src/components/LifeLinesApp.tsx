import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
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
  User,
  Wallet,
} from 'lucide-react';
import {
  DayHistorySummary,
  PlanConfig,
  StepCompletion,
  StepItem,
  SymptomLog,
} from '../types/routine';
import { generateCalendarIcs, getEffectiveStepTime } from '../data/routineStore';
import { AppLanguage, AppTheme, UI_STRINGS, URDU_STEPS_BY_ID } from '../data/i18n';

interface LifeLinesAppProps {
  isNativeMobile: boolean;
  language: AppLanguage;
  theme: AppTheme;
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
}

type MobileTab = 'splash' | 'steps' | 'care' | 'history' | 'times' | 'settings';
type CareSubView = 'care' | 'history' | 'times' | 'settings';
type StepFilter = 'all' | 'pending' | 'done';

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
}) => {
  const t = UI_STRINGS[language];
  const isUrdu = language === 'ur';

  const [mobileTab, setMobileTab] = useState<MobileTab>('splash');
  const [desktopRightView, setDesktopRightView] = useState<CareSubView>('care');
  const [searchQuery, setSearchQuery] = useState('');
  const [stepFilter, setStepFilter] = useState<StepFilter>('all');
  const [expandedStepId, setExpandedStepId] = useState<number | null>(null);
  const [openAccordion, setOpenAccordion] = useState<'plan' | 'checkin' | null>('checkin');
  const [painDraft, setPainDraft] = useState<number>(symptomLog?.painScore ?? 3);
  const [notesDraft, setNotesDraft] = useState<string>(symptomLog?.notes ?? '');
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(true);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);

  const toastTimerRef = useRef<number | null>(null);
  const stepsListRef = useRef<HTMLDivElement | null>(null);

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

  const handleConfirmReset = () => {
    onResetData();
    setShowResetModal(false);
    triggerToast(t.toastResetDone);
  };

  // Shared Neomorphic Surface Utility Classes (Light + Dark paired)
  const phoneShellClass =
    'bg-gradient-to-b from-[#FAFBFD] via-[#EEF2F7] to-[#E3E9F2] dark:from-[#10253B] dark:via-[#0C1D30] dark:to-[#081524] text-[#0D3559] dark:text-[#F0F7FF]';
  const desktopCardShadow =
    'shadow-[16px_22px_38px_rgba(44,77,102,0.28),-6px_-6px_18px_rgba(255,255,255,0.45)] dark:shadow-[18px_24px_44px_rgba(0,0,0,0.65),-4px_-4px_16px_rgba(48,125,185,0.12)]';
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
  const renderSplashPanel = (mode: 'mobile' | 'desktop') => (
    <div
      className={`flex flex-col justify-between relative overflow-hidden ${phoneShellClass} ${
        mode === 'mobile'
          ? 'min-h-screen w-full pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]'
          : `w-full rounded-[34px] min-h-[710px] ${desktopCardShadow}`
      }`}
    >
      {/* Top Bar */}
      <div className="px-5 pt-5 flex items-center justify-between gap-2 relative z-10">
        {mode === 'mobile' ? (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] flex items-center justify-center text-white shadow-[0_6px_16px_rgba(0,152,216,0.35)]">
            <User className="w-5 h-5" />
          </div>
        ) : (
          <div className="w-full flex justify-center">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] flex items-center justify-center text-white shadow-[0_6px_16px_rgba(0,152,216,0.35)]">
              <User className="w-5 h-5" />
            </div>
          </div>
        )}
        {mode === 'mobile' && renderUtilityControls()}
      </div>

      {/* Brand Title & Giant 3D Sculpted Concave-Convex Medallion */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center relative z-10 py-5">
        <h1
          className={`font-extrabold text-[#0D3559] dark:text-[#F0F7FF] ${
            isUrdu
              ? 'text-[34px] leading-[1.8]'
              : 'text-[26px] tracking-[0.06em] leading-tight'
          }`}
        >
          {t.appName}
          <span
            className={`block font-bold ${
              isUrdu
                ? 'text-sm text-[#0082C8] dark:text-[#38D6F5] leading-[1.9]'
                : 'text-[19px] tracking-[0.14em] mt-0.5'
            }`}
          >
            {t.appSubtitle}
          </span>
        </h1>

        {/* Iconic Giant 3D Sculpted Concave-Convex Circular Medallion */}
        <div className="my-6 relative flex items-center justify-center">
          <div className="w-48 h-48 rounded-full bg-gradient-to-br from-[#C4D0DF] via-[#F2F6FB] to-[#FFFFFF] dark:from-[#06101B] dark:via-[#122942] dark:to-[#1C3D5E] p-5 shadow-[14px_16px_32px_rgba(146,174,198,0.55),-12px_-12px_28px_rgba(255,255,255,0.95)] dark:shadow-[14px_16px_32px_rgba(0,0,0,0.72),-8px_-8px_22px_rgba(45,115,175,0.16)] flex items-center justify-center">
            <div className="w-full h-full rounded-full bg-gradient-to-br from-[#FFFFFF] via-[#F4F7FB] to-[#DFE7F1] dark:from-[#0D2136] dark:via-[#112A44] dark:to-[#081625] p-4 shadow-[inset_6px_6px_14px_rgba(164,186,210,0.45),inset_-6px_-6px_14px_rgba(255,255,255,0.95)] dark:shadow-[inset_6px_6px_14px_rgba(2,8,16,0.78),inset_-6px_-6px_14px_rgba(48,118,175,0.18)] flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] p-3.5 shadow-[0_10px_24px_rgba(0,145,212,0.42)] flex items-center justify-center">
                <div className="w-full h-full rounded-full border-[9px] border-white/95 relative flex items-center justify-center">
                  <div className="w-full h-[9px] bg-white/95 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>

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
          onClick={() => {
            if (mode === 'mobile') {
              navigateMobileTab('steps');
            } else if (nextPendingStep) {
              setExpandedStepId(nextPendingStep.stepId);
              stepsListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } else {
              setDesktopRightView('history');
            }
          }}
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
    mode: 'mobile' | 'desktop';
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

        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] flex items-center justify-center text-white shadow-[0_5px_14px_rgba(0,152,216,0.35)] shrink-0">
          <User className="w-5 h-5" />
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
  const renderHistoryContent = (onPickDay: (dayNumber: number) => void, onBack?: () => void) => (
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

      {summaries.length === 0 ? (
        <div className={`p-6 rounded-[22px] text-center text-xs text-[#5B7088] dark:text-[#93B4D2] ${recessedWellClass}`}>
          {t.historyEmpty}
        </div>
      ) : (
        <div className="space-y-2.5">
          {summaries.slice(0, 30).map((day) => (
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
      return renderSplashPanel('mobile');
    }

    return (
      <div
        className={`min-h-screen w-full flex flex-col relative pt-[env(safe-area-inset-top)] ${phoneShellClass}`}
      >
        {renderArchedHeader({
          mode: 'mobile',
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
  // DESKTOP / .EXE LAYOUT (Exact Sample-Image 3-Panel Pearlescent Triptych)
  // =========================================================================
  const renderDesktopExperience = () => (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#9EC2D6] via-[#B2D0E0] to-[#94BACF] dark:from-[#040D17] dark:via-[#081A2E] dark:to-[#04101D] flex flex-col justify-center px-6 py-6 relative">
      {/* Compact Top Utility Row (Brand + Urdu & Dark/Light Toggles) */}
      <div className="w-full max-w-[1160px] mx-auto mb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] flex items-center justify-center text-white shadow-[0_6px_16px_rgba(0,130,200,0.35)]">
            <HeartPulse className="w-5 h-5" />
          </div>
          <span
            className={`font-extrabold text-[#0D3559] dark:text-[#F0F7FF] whitespace-nowrap ${
              isUrdu ? 'text-2xl leading-[1.6]' : 'text-lg tracking-wide'
            }`}
          >
            {t.appName}
          </span>
        </div>

        {savedToast && (
          <div className="px-4 py-1.5 rounded-full bg-[#0D3559] dark:bg-[#00C8E8] text-white dark:text-[#041524] text-xs font-bold shadow-lg">
            {savedToast}
          </div>
        )}

        {renderUtilityControls()}
      </div>

      {/* Exact 3-Screen Sample Image Triptych — All 3 Panels Live & Synced */}
      <div className="w-full max-w-[1160px] mx-auto grid grid-cols-3 gap-7 items-stretch">
        {/* PHONE 1: Splash / Plan Launcher */}
        {renderSplashPanel('desktop')}

        {/* PHONE 2: Daily 9 Steps Checklist */}
        <section
          aria-label={t.navSteps}
          className={`w-full rounded-[34px] h-[710px] flex flex-col overflow-hidden ${phoneShellClass} ${desktopCardShadow}`}
        >
          {renderArchedHeader({ mode: 'desktop' })}
          <div className="flex-1 overflow-y-auto px-4 pt-1 pb-2">{renderStepsContent()}</div>
          {renderBottomDock('steps', (key) => {
            if (key !== 'steps') setDesktopRightView(key);
          }, false)}
        </section>

        {/* PHONE 3: Care Profile, Accordions, Quick Actions + Sub-Views */}
        <section
          aria-label={t.navCare}
          className={`w-full rounded-[34px] h-[710px] flex flex-col overflow-hidden ${phoneShellClass} ${desktopCardShadow}`}
        >
          {renderArchedHeader({
            mode: 'desktop',
            onBack: desktopRightView !== 'care' ? () => setDesktopRightView('care') : undefined,
            onMenu: () =>
              setDesktopRightView((v) => (v === 'settings' ? 'care' : 'settings')),
          })}
          <div className="flex-1 overflow-y-auto px-4 pt-1 pb-2">
            {desktopRightView === 'care' &&
              renderCareProfileContent((sub) => setDesktopRightView(sub))}
            {desktopRightView === 'history' &&
              renderHistoryContent(
                (dayNum) => onSelectDay(dayNum),
                () => setDesktopRightView('care')
              )}
            {desktopRightView === 'times' &&
              renderEditTimesContent(() => setDesktopRightView('care'))}
            {desktopRightView === 'settings' &&
              renderSettingsContent(() => setDesktopRightView('care'))}
          </div>
          {renderBottomDock(desktopRightView, (key) => {
            if (key === 'steps') {
              stepsListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } else {
              setDesktopRightView(key);
            }
          }, false)}
        </section>
      </div>
    </div>
  );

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
