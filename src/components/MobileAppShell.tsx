import React, { useEffect, useMemo, useState } from 'react';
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
  Droplets,
  Flame,
  HeartPulse,
  Leaf,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Pill,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  Wallet,
  X,
} from 'lucide-react';
import {
  DayHistorySummary,
  PlanConfig,
  StepCompletion,
  StepItem,
  SymptomLog,
} from '../types/routine';
import { getEffectiveStepTime } from '../data/routineStore';

interface MobileAppShellProps {
  plan: PlanConfig;
  selectedDay: number;
  steps: StepItem[];
  completions: StepCompletion[];
  symptomLog: SymptomLog | null;
  summaries: DayHistorySummary[];
  onSelectDay: (day: number) => void;
  onToggleCompletion: (dayNumber: number, stepId: number, completed: boolean) => void;
  onSaveSymptom: (input: {
    dayNumber: number;
    painScore: number;
    notes: string | null;
  }) => void;
  onUpdatePlan: (plan: PlanConfig) => void;
  onExitMobilePreview?: () => void;
}

type MobileTab = 'splash' | 'steps' | 'profile' | 'history' | 'settings';

function formatDateForDay(startDate: string, dayNumber: number): string {
  const [y, m, d] = startDate.split('-').map(Number);
  const dt = new Date(y || 2026, (m || 1) - 1, (d || 1) + (dayNumber - 1));
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatDisplayTime(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${suffix}`;
}

function StepGlyph({ stepNumber, completed }: { stepNumber: number; completed: boolean }) {
  const icons = [Droplets, Leaf, Sun, Sparkles, Flame, HeartPulse, Pill, Activity, Moon];
  const Icon = icons[(stepNumber - 1) % icons.length];

  return (
    <div
      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all ${
        completed
          ? 'bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white shadow-[0_6px_14px_rgba(0,152,216,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)]'
          : 'bg-gradient-to-br from-[#E7F8FD] to-[#CFEBF7] text-[#0094D4] shadow-[inset_2px_2px_5px_rgba(148,184,210,0.45),inset_-2px_-2px_5px_rgba(255,255,255,0.9)]'
      }`}
    >
      {completed ? <Check className="w-5 h-5 stroke-[2.8]" /> : <Icon className="w-5 h-5" />}
    </div>
  );
}

export const MobileAppShell: React.FC<MobileAppShellProps> = ({
  plan,
  selectedDay,
  steps,
  completions,
  symptomLog,
  summaries,
  onSelectDay,
  onToggleCompletion,
  onSaveSymptom,
  onUpdatePlan,
  onExitMobilePreview,
}) => {
  const [activeTab, setActiveTab] = useState<MobileTab>('splash');
  const [searchQuery, setSearchQuery] = useState('');
  const [showLocalNames, setShowLocalNames] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'plan' | 'checkin' | null>('checkin');
  const [painDraft, setPainDraft] = useState<number>(symptomLog?.painScore ?? 3);
  const [notesDraft, setNotesDraft] = useState<string>(symptomLog?.notes ?? '');
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(true);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  useEffect(() => {
    setPainDraft(symptomLog?.painScore ?? 3);
    setNotesDraft(symptomLog?.notes ?? '');
  }, [selectedDay, symptomLog]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.history.state?.lifelinesTab) {
      window.history.replaceState({ lifelinesTab: 'splash' }, '');
    }
    const handlePopState = (event: PopStateEvent) => {
      const targetTab = event.state?.lifelinesTab;
      if (
        targetTab === 'splash' ||
        targetTab === 'steps' ||
        targetTab === 'profile' ||
        targetTab === 'history' ||
        targetTab === 'settings'
      ) {
        setActiveTab(targetTab);
      } else {
        setActiveTab('splash');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTab = (nextTab: MobileTab) => {
    setActiveTab((prev) => {
      if (prev !== nextTab && typeof window !== 'undefined') {
        window.history.pushState({ lifelinesTab: nextTab }, '');
      }
      return nextTab;
    });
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

  const filteredSteps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return steps;
    return steps.filter((s) => {
      const effectiveTime = getEffectiveStepTime(s, plan);
      return (
        s.title.toLowerCase().includes(q) ||
        s.ingredientsEnglish.join(', ').toLowerCase().includes(q) ||
        s.ingredientsLocal.join(', ').toLowerCase().includes(q) ||
        effectiveTime.includes(q)
      );
    });
  }, [steps, searchQuery, plan]);

  const triggerToast = (msg: string) => {
    setSavedToast(msg);
    window.setTimeout(() => setSavedToast(null), 2200);
  };

  const handleSavePain = () => {
    onSaveSymptom({
      dayNumber: selectedDay,
      painScore: painDraft,
      notes: notesDraft.trim() || null,
    });
    triggerToast(`Saved Day ${selectedDay} pain score (${painDraft}/10)`);
  };

  const handleDurationSwitch = (days: 45 | 50) => {
    onUpdatePlan({ ...plan, durationDays: days });
    triggerToast(`Switched to ${days}-day routine cycle`);
  };

  const formattedDate = formatDateForDay(plan.startDate, selectedDay);

  if (activeTab === 'splash') {
    return (
      <div className="min-h-screen w-full bg-gradient-to-b from-[#FAFBFD] via-[#EEF2F7] to-[#E3E9F2] text-[#0D3559] flex flex-col justify-between relative overflow-hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
        {/* Top bar */}
        <div className="px-6 pt-5 flex items-center justify-between relative z-10">
          <div className="w-9 h-9" />
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] flex items-center justify-center text-white shadow-[0_6px_16px_rgba(0,152,216,0.35)]">
            <User className="w-5 h-5" />
          </div>
          {onExitMobilePreview ? (
            <button
              type="button"
              onClick={onExitMobilePreview}
              aria-label="Exit mobile preview"
              className="w-9 h-9 rounded-full bg-[#EEF2F7] text-[#5B7088] flex items-center justify-center shadow-[4px_4px_10px_#CBD6E4,-4px_-4px_10px_#FFFFFF]"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <div className="w-9 h-9" />
          )}
        </div>

        {/* Center Brand & Giant Sculpted Medallion */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center relative z-10 py-6">
          <h1 className="text-[28px] font-extrabold tracking-[0.06em] leading-tight text-[#0D3559]">
            LIFE LINES
            <span className="block text-[20px] font-bold tracking-[0.14em] mt-0.5">
              APP
            </span>
          </h1>

          {/* Giant 3D Sculpted Concave-Convex Medallion */}
          <div className="my-8 relative flex items-center justify-center">
            <div className="w-56 h-56 rounded-full bg-gradient-to-br from-[#D7E0EC] via-[#F2F6FB] to-[#FFFFFF] p-6 shadow-[16px_18px_36px_rgba(146,174,198,0.55),-14px_-14px_30px_rgba(255,255,255,0.95)] flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-gradient-to-br from-[#FFFFFF] via-[#F4F7FB] to-[#DFE7F1] p-5 shadow-[inset_8px_8px_18px_rgba(164,186,210,0.45),inset_-8px_-8px_18px_rgba(255,255,255,0.95)] flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] p-4 shadow-[0_12px_26px_rgba(0,145,212,0.42)] flex items-center justify-center">
                  <div className="w-full h-full rounded-full border-[11px] border-white/95 relative flex items-center justify-center">
                    <div className="w-full h-[11px] bg-white/95 rounded-full" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#5B7088] max-w-[260px]">
            Offline-first {plan.durationDays}-day 9-step wellness schedule with daily reminders and symptom tracking.
          </p>
          <p className="mt-2 font-mono text-xs font-semibold text-[#0082C8] tabular-nums">
            Day {selectedDay} of {plan.durationDays} · {completedCount}/{steps.length} complete
          </p>
        </div>

        {/* Bottom Curved Cyan Wave Drawer */}
        <div className="relative pt-10 pb-8 px-7 bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] rounded-t-[48px] shadow-[0_-10px_30px_rgba(0,130,200,0.22)]">
          <button
            type="button"
            onClick={() => navigateTab('steps')}
            className="w-full py-4 rounded-full bg-gradient-to-b from-[#FFFFFF] via-[#F4F7FB] to-[#DCE5F0] text-[#0D3559] font-extrabold text-sm tracking-[0.08em] uppercase shadow-[0_10px_24px_rgba(6,74,116,0.28),inset_0_2px_2px_#FFFFFF] active:scale-[0.98] transition-transform"
          >
            CONTINUE DAY {selectedDay}
          </button>

          <div className="mt-5 text-center">
            <p className="text-[11px] text-white/85">
              Active routine cycle: {plan.durationDays} days
            </p>
            <button
              type="button"
              onClick={() => handleDurationSwitch(plan.durationDays === 45 ? 50 : 45)}
              className="mt-1 text-xs font-bold text-white underline underline-offset-4"
            >
              Switch to {plan.durationDays === 45 ? 50 : 45}-Day Cycle
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#FAFBFD] via-[#EEF2F7] to-[#E3E9F2] text-[#0D3559] flex flex-col relative pt-[env(safe-area-inset-top)]">
      {/* Curved Cyan Arch Ribbon Header */}
      <header className="relative shrink-0">
        <div className="px-5 pt-3 pb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigateTab('splash')}
            aria-label="Back to launch screen"
            className="w-9 h-9 rounded-full bg-[#EEF2F7] text-[#0D3559] flex items-center justify-center shadow-[4px_4px_10px_#CBD6E4,-4px_-4px_10px_#FFFFFF]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] flex items-center justify-center text-white shadow-[0_5px_14px_rgba(0,152,216,0.35)]">
            <User className="w-5 h-5" />
          </div>

          {onExitMobilePreview ? (
            <button
              type="button"
              onClick={onExitMobilePreview}
              aria-label="Exit mobile preview"
              className="w-9 h-9 rounded-full bg-[#EEF2F7] text-[#5B7088] flex items-center justify-center shadow-[4px_4px_10px_#CBD6E4,-4px_-4px_10px_#FFFFFF]"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigateTab(activeTab === 'settings' ? 'steps' : 'settings')}
              aria-label="Open menu"
              className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00E5F5] to-[#0082C8] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(0,145,212,0.35)]"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Arched Cyan Ribbon */}
        <div className="mx-3 h-7 rounded-t-[28px] bg-gradient-to-r from-[#00E5F5] via-[#00B2DC] to-[#0082C8] relative overflow-hidden">
          <div className="absolute inset-x-0 -bottom-3 h-6 bg-[#F6F9FC] rounded-t-[100%]" />
        </div>
      </header>

      {/* Toast Notification */}
      {savedToast && (
        <div className="mx-5 mb-2 px-4 py-2 rounded-full bg-[#0D3559] text-white text-xs font-semibold text-center shadow-lg">
          {savedToast}
        </div>
      )}

      {/* Main Scrollable Screen Content */}
      <main className="flex-1 overflow-y-auto px-5 pb-28 pt-1">
        {activeTab === 'steps' && (
          <div className="space-y-4">
            {/* Day Switcher & Progress */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[#0D3559] leading-tight">
                  Day {selectedDay} Routine
                </h2>
                <p className="text-xs text-[#5B7088] font-mono tabular-nums">
                  {formattedDate} · {completedCount}/{steps.length} done
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectDay(Math.max(1, selectedDay - 1))}
                  disabled={selectedDay <= 1}
                  aria-label="Previous day"
                  className="w-8 h-8 rounded-full bg-[#EEF2F7] text-[#0D3559] disabled:opacity-40 flex items-center justify-center shadow-[3px_3px_8px_#CBD6E4,-3px_-3px_8px_#FFFFFF]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectDay(Math.min(plan.durationDays, selectedDay + 1))}
                  disabled={selectedDay >= plan.durationDays}
                  aria-label="Next day"
                  className="w-8 h-8 rounded-full bg-[#EEF2F7] text-[#0D3559] disabled:opacity-40 flex items-center justify-center shadow-[3px_3px_8px_#CBD6E4,-3px_-3px_8px_#FFFFFF]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Recessed Soft-Silver Pill Search Bar */}
            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-b from-[#DCE4EE] to-[#EFF3F8] shadow-[inset_4px_4px_8px_rgba(164,184,206,0.55),inset_-4px_-4px_8px_rgba(255,255,255,0.9)]">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 9 daily steps..."
                  className="w-full bg-transparent text-xs font-medium text-[#0D3559] placeholder:text-[#6B8299] focus:outline-none"
                />
                <Search className="w-4 h-4 text-[#0D3559] shrink-0" />
              </div>

              <button
                type="button"
                onClick={() => setShowLocalNames((v) => !v)}
                className={`px-3 py-2.5 rounded-full text-[11px] font-bold transition-all whitespace-nowrap ${
                  showLocalNames
                    ? 'bg-gradient-to-r from-[#00C8E8] to-[#0082C8] text-white shadow-[0_4px_12px_rgba(0,130,200,0.3)]'
                    : 'bg-[#EEF2F7] text-[#0D3559] shadow-[4px_4px_8px_#CBD6E4,-4px_-4px_8px_#FFFFFF]'
                }`}
              >
                {showLocalNames ? 'Local' : 'EN'}
              </button>
            </div>

            {/* Pearlescent Step Cards */}
            <div className="space-y-3">
              {filteredSteps.map((step) => {
                const isDone = dayCompletions.get(step.stepId) === true;
                return (
                  <button
                    key={step.stepId}
                    type="button"
                    onClick={() => onToggleCompletion(selectedDay, step.stepId, !isDone)}
                    className={`w-full text-left p-3.5 rounded-[22px] flex items-center gap-3.5 transition-all active:scale-[0.99] ${
                      isDone
                        ? 'bg-gradient-to-b from-[#EEF8FC] to-[#E1F1F8] shadow-[inset_3px_3px_7px_rgba(146,182,208,0.45),inset_-3px_-3px_7px_rgba(255,255,255,0.95)]'
                        : 'bg-gradient-to-b from-[#FAFBFD] to-[#E6EDF5] shadow-[6px_6px_14px_rgba(162,184,206,0.45),-5px_-5px_12px_rgba(255,255,255,0.95)]'
                    }`}
                  >
                    <StepGlyph stepNumber={step.stepId} completed={isDone} />
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-bold truncate ${
                          isDone ? 'text-[#0073B1] line-through' : 'text-[#0D3559]'
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-[11px] text-[#5B7088] truncate mt-0.5">
                        {(showLocalNames ? step.ingredientsLocal : step.ingredientsEnglish).join(', ')}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-xs font-extrabold text-[#0D3559] tabular-nums">
                        {formatDisplayTime(getEffectiveStepTime(step, plan))}
                      </span>
                      <span className="block text-[10px] font-semibold text-[#0094D4] mt-0.5">
                        {isDone ? 'Done' : `Step ${step.stepId}`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="space-y-5 pt-1">
            {/* Centered Circular Medallion + Status */}
            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#D7E0EC] via-[#F2F6FB] to-[#FFFFFF] p-2.5 shadow-[10px_10px_22px_rgba(154,180,204,0.5),-8px_-8px_18px_rgba(255,255,255,0.95)] flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#FFFFFF] to-[#E3ECF5] shadow-[inset_4px_4px_10px_rgba(164,186,210,0.4),inset_-4px_-4px_10px_#FFFFFF] flex items-center justify-center text-[#00A8D8]">
                  <ShieldCheck className="w-10 h-10" />
                </div>
              </div>
              <h2 className="mt-3 text-lg font-extrabold text-[#0D3559]">
                Life Lines Cycle
              </h2>
              <p className="text-xs text-[#5B7088]">
                Day {selectedDay} of {plan.durationDays} · {completedCount}/9 steps
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0088C8]">
                <MapPin className="w-3.5 h-3.5" />
                <span>Offline Storage · {formattedDate}</span>
              </p>
            </div>

            {/* Accordion 1: Cycle Plan */}
            <div className="space-y-3">
              <div className="rounded-[24px] bg-gradient-to-b from-[#DCE4EE] to-[#EFF3F8] shadow-[inset_4px_4px_8px_rgba(164,184,206,0.5),inset_-4px_-4px_8px_rgba(255,255,255,0.92)] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'plan' ? null : 'plan')}
                  className="w-full px-5 py-3.5 flex items-center justify-between text-left"
                >
                  <span className="text-xs font-extrabold text-[#0D3559]">
                    Cycle Duration ({plan.durationDays} Days)
                  </span>
                  {openAccordion === 'plan' ? (
                    <ChevronUp className="w-4 h-4 text-[#0D3559]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#0D3559]" />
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
                          className={`py-2.5 rounded-full text-xs font-extrabold transition-all ${
                            plan.durationDays === days
                              ? 'bg-gradient-to-r from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white shadow-[0_6px_14px_rgba(0,130,200,0.3)]'
                              : 'bg-[#F4F7FB] text-[#0D3559] shadow-[3px_3px_7px_#CBD6E4,-3px_-3px_7px_#FFFFFF]'
                          }`}
                        >
                          {days} Days
                        </button>
                      ))}
                    </div>
                    <label className="block">
                      <span className="text-[11px] font-semibold text-[#5B7088]">
                        Start Date
                      </span>
                      <input
                        type="date"
                        value={plan.startDate}
                        onChange={(e) => {
                          if (e.target.value) {
                            onUpdatePlan({ ...plan, startDate: e.target.value });
                            triggerToast('Updated start date');
                          }
                        }}
                        className="mt-1 w-full px-3.5 py-2 rounded-full bg-white/80 text-xs font-mono text-[#0D3559] border border-[#D4DFEC]"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Accordion 2: Daily Pain Score 1-10 */}
              <div className="rounded-[24px] bg-gradient-to-b from-[#DCE4EE] to-[#EFF3F8] shadow-[inset_4px_4px_8px_rgba(164,184,206,0.5),inset_-4px_-4px_8px_rgba(255,255,255,0.92)] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'checkin' ? null : 'checkin')}
                  className="w-full px-5 py-3.5 flex items-center justify-between text-left"
                >
                  <span className="text-xs font-extrabold text-[#0D3559]">
                    Daily Pain Check-In ({painDraft}/10)
                  </span>
                  {openAccordion === 'checkin' ? (
                    <ChevronUp className="w-4 h-4 text-[#0D3559]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#0D3559]" />
                  )}
                </button>
                {openAccordion === 'checkin' && (
                  <div className="px-5 pb-4 pt-1 space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#5B7088]">
                      <span>Mild (1)</span>
                      <span className="font-mono text-sm font-extrabold text-[#0082C8]">
                        {painDraft} / 10
                      </span>
                      <span>Severe (10)</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={painDraft}
                      onChange={(e) => setPainDraft(Number(e.target.value))}
                      className="w-full accent-[#0094D4]"
                    />
                    <textarea
                      rows={2}
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Symptom notes for today..."
                      className="w-full px-3.5 py-2 rounded-2xl bg-white/85 text-xs text-[#0D3559] placeholder:text-[#7C92A8] border border-[#D4DFEC] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSavePain}
                      className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white text-xs font-extrabold shadow-[0_6px_14px_rgba(0,130,200,0.3)]"
                    >
                      Save Check-In
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 3 Circular Neomorphic Quick-Action Medallions */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                {
                  label: 'Alarms',
                  icon: Clock,
                  onClick: () => navigateTab('settings'),
                },
                {
                  label: 'Check-In',
                  icon: MessageSquare,
                  onClick: () => setOpenAccordion('checkin'),
                },
                {
                  label: 'History',
                  icon: Calendar,
                  onClick: () => navigateTab('history'),
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.onClick}
                    className="flex flex-col items-center gap-2"
                  >
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FFFFFF] to-[#DFE7F1] p-2.5 shadow-[6px_6px_14px_rgba(154,180,204,0.5),-5px_-5px_12px_#FFFFFF] flex items-center justify-center">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white flex items-center justify-center shadow-[0_4px_10px_rgba(0,140,205,0.35)]">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#0D3559]">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#0D3559]">Day History</h2>
            <p className="text-xs text-[#5B7088]">
              Tap any day to jump straight to its 9-step routine.
            </p>
            <div className="space-y-2.5">
              {summaries.slice(0, 20).map((day) => (
                <button
                  key={day.dayNumber}
                  type="button"
                  onClick={() => {
                    onSelectDay(day.dayNumber);
                    navigateTab('steps');
                  }}
                  className="w-full p-3.5 rounded-[20px] bg-gradient-to-b from-[#FAFBFD] to-[#E6EDF5] shadow-[5px_5px_12px_rgba(162,184,206,0.42),-4px_-4px_10px_#FFFFFF] flex items-center justify-between text-left"
                >
                  <div>
                    <p className="text-sm font-extrabold text-[#0D3559]">
                      Day {day.dayNumber}
                    </p>
                    <p className="text-[11px] text-[#5B7088] font-mono">
                      {formatDateForDay(plan.startDate, day.dayNumber)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {day.symptomLog !== null && (
                      <span className="px-2.5 py-1 rounded-full bg-[#D6F7FD] text-[#0D3559] font-mono text-[11px] font-bold">
                        Pain {day.symptomLog.painScore}/10
                      </span>
                    )}
                    <span className="font-mono text-xs font-extrabold text-[#0082C8] tabular-nums">
                      {day.completedCount}/{day.totalStepsCount}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#0D3559]">Routine Settings</h2>
            <div className="p-4 rounded-[22px] bg-gradient-to-b from-[#FAFBFD] to-[#E6EDF5] shadow-[6px_6px_14px_rgba(162,184,206,0.45),-5px_-5px_12px_#FFFFFF] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#0D3559]">Daily Reminders</p>
                  <p className="text-[11px] text-[#5B7088]">
                    9 scheduled step alerts ({plan.durationDays}-day plan)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRemindersEnabled((prev) => {
                      const next = !prev;
                      triggerToast(next ? 'Reminders enabled' : 'Reminders muted');
                      return next;
                    });
                  }}
                  className={`w-12 h-7 rounded-full p-1 transition-colors ${
                    remindersEnabled
                      ? 'bg-gradient-to-r from-[#00C8E8] to-[#0082C8]'
                      : 'bg-[#CBD6E4]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      remindersEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="pt-3 border-t border-[#D8E2EE] flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#0D3559]">Local Ingredient Names</p>
                  <p className="text-[11px] text-[#5B7088]">
                    Display regional names on step cards
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLocalNames((v) => !v)}
                  className={`w-12 h-7 rounded-full p-1 transition-colors ${
                    showLocalNames
                      ? 'bg-gradient-to-r from-[#00C8E8] to-[#0082C8]'
                      : 'bg-[#CBD6E4]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      showLocalNames ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="pt-3 border-t border-[#D8E2EE] flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#0D3559]">Launch Screen</p>
                  <p className="text-[11px] text-[#5B7088]">Return to Life Lines splash</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTab('splash')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EEF2F7] text-[#0D3559] text-xs font-bold shadow-[3px_3px_7px_#CBD6E4,-3px_-3px_7px_#FFFFFF]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Open</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Fixed 5-Icon Neomorphic Bottom Dock with Centered Glowing Cyan Circle */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 px-5 pt-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] bg-gradient-to-t from-[#E5ECF4] via-[#F2F6FB]/95 to-transparent backdrop-blur-md z-30"
      >
        <div className="max-w-md mx-auto h-16 px-4 rounded-full bg-gradient-to-b from-[#FAFBFD] to-[#E6EDF5] shadow-[8px_8px_18px_rgba(146,174,198,0.5),-6px_-6px_14px_rgba(255,255,255,0.95)] flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigateTab('history')}
            aria-label="History"
            className={`p-2 transition-colors ${
              activeTab === 'history' ? 'text-[#0082C8]' : 'text-[#54B8DC]'
            }`}
          >
            <Activity className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => navigateTab('profile')}
            aria-label="Cycle summary"
            className={`p-2 transition-colors ${
              activeTab === 'profile' ? 'text-[#0082C8]' : 'text-[#54B8DC]'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
          </button>

          {/* Center Floating Glowing Cyan Circle */}
          <button
            type="button"
            onClick={() => navigateTab('steps')}
            aria-label="Daily steps"
            className="w-13 h-13 -mt-5 rounded-full bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0082C8] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(0,152,216,0.48),inset_0_1px_2px_rgba(255,255,255,0.65)] active:scale-95 transition-transform"
          >
            <Wallet className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              navigateTab('profile');
              setOpenAccordion('checkin');
            }}
            aria-label="Check-in alerts"
            className="p-2 text-[#54B8DC] hover:text-[#0082C8] transition-colors"
          >
            <Bell className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => navigateTab('settings')}
            aria-label="Settings"
            className={`p-2 transition-colors ${
              activeTab === 'settings' ? 'text-[#0082C8]' : 'text-[#54B8DC]'
            }`}
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </nav>
    </div>
  );
};
