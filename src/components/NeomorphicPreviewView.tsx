import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Droplets,
  HeartPulse,
  Info,
  MapPin,
  Menu,
  Pill,
  Search,
  Settings,
  Sparkles,
  User,
  Wallet,
} from 'lucide-react';
import {
  DayHistorySummary,
  PlanConfig,
  PlanDuration,
  StepCompletion,
  StepItem,
  SymptomLog,
} from '../types/routine';

type DockTab = 'history' | 'stats' | 'today' | 'alarms' | 'settings';

interface NeomorphicPreviewViewProps {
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
  onOpenStage12Source: () => void;
}

export const NeomorphicPreviewView: React.FC<NeomorphicPreviewViewProps> = ({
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
  onOpenStage12Source,
}) => {
  // Screen 2 interactive state (search, language, dock tab)
  const [searchQuery, setSearchQuery] = useState('');
  const [showLocalNames, setShowLocalNames] = useState(false);
  const [middleDockTab, setMiddleDockTab] = useState<DockTab>('today');

  // Screen 3 interactive state (accordions, pain draft, quick actions, dock tab)
  const [openAccordion, setOpenAccordion] = useState<'plan' | 'symptom' | null>('symptom');
  const [painScore, setPainScore] = useState<number>(symptomLog?.painScore ?? 3);
  const [notes, setNotes] = useState<string>(symptomLog?.notes ?? '');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [alarmsEnabled, setAlarmsEnabled] = useState(true);
  const [calendarEnabled, setCalendarEnabled] = useState(true);
  const [rightDockTab, setRightDockTab] = useState<DockTab>('today');

  useEffect(() => {
    setPainScore(symptomLog?.painScore ?? 3);
    setNotes(symptomLog?.notes ?? '');
  }, [selectedDay, symptomLog?.painScore, symptomLog?.notes]);

  const activeSteps = useMemo(
    () => steps.filter((s) => s.isActive).sort((a, b) => a.stepId - b.stepId),
    [steps]
  );

  const filteredSteps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeSteps;
    return activeSteps.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.time.toLowerCase().includes(q) ||
        s.ingredientsEnglish.some((i) => i.toLowerCase().includes(q)) ||
        s.ingredientsLocal.some((i) => i.toLowerCase().includes(q))
    );
  }, [activeSteps, searchQuery]);

  const completedIds = useMemo(() => {
    const set = new Set<number>();
    completions.forEach((c) => {
      if (c.dayNumber === selectedDay && c.completed) {
        set.add(c.stepId);
      }
    });
    return set;
  }, [completions, selectedDay]);

  const recentSummaries = useMemo(
    () => [...summaries].sort((a, b) => b.dayNumber - a.dayNumber).slice(0, 6),
    [summaries]
  );

  const completionPct =
    activeSteps.length > 0
      ? Math.round((completedIds.size / activeSteps.length) * 100)
      : 0;

  const handleSaveSymptom = () => {
    const cleaned = notes.trim();
    onSaveSymptom({
      dayNumber: selectedDay,
      painScore,
      notes: cleaned.length > 0 ? cleaned : null,
    });
    setFeedbackBanner(`Day ${selectedDay} pain score (${painScore}/10) saved to Room.`);
  };

  const handleDurationChange = (days: PlanDuration) => {
    onUpdatePlan({ ...plan, durationDays: days });
    setFeedbackBanner(`Plan updated to ${days}-day cycle.`);
  };

  const renderBottomDock = (
    activeTab: DockTab,
    onSelect: (tab: DockTab) => void,
    dockName: string
  ) => (
    <div
      className="mt-auto px-4 pt-3 pb-4 rounded-b-[34px] bg-gradient-to-b from-[#EDF2F8] via-[#E4EBF4] to-[#D7E1EE] shadow-[inset_0_2px_6px_rgba(255,255,255,0.9)] flex items-center justify-between"
      role="tablist"
      aria-label={dockName}
    >
      {(
        [
          { id: 'history', label: 'History', icon: Activity },
          { id: 'stats', label: 'Adherence', icon: BarChart3 },
          { id: 'today', label: 'Routine', icon: Wallet },
          { id: 'alarms', label: 'Alarms', icon: Bell },
          { id: 'settings', label: 'Settings', icon: Settings },
        ] as const
      ).map((item) => {
        const Icon = item.icon;
        const isCenter = item.id === 'today';
        const isActive = activeTab === item.id;

        if (isCenter) {
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={item.label}
              onClick={() => onSelect(item.id)}
              className={`w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br from-[#00E1F5] via-[#00B2DC] to-[#0082C8] text-white transition-transform duration-150 active:scale-95 ${
                isActive
                  ? 'shadow-[0_6px_16px_rgba(0,168,214,0.45),inset_0_2px_4px_rgba(255,255,255,0.45)] ring-4 ring-white/70'
                  : 'shadow-[0_4px_12px_rgba(0,145,200,0.3)] opacity-90 hover:opacity-100'
              }`}
            >
              <Icon className="w-5 h-5" />
            </button>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={item.label}
            onClick={() => onSelect(item.id)}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-150 ${
              isActive
                ? 'bg-white/80 text-[#0088CC] shadow-[inset_2px_2px_5px_#C5D2E0,inset_-2px_-2px_5px_#FFFFFF]'
                : 'text-[#00A5D4] hover:text-[#007BB8]'
            }`}
          >
            <Icon className="w-5 h-5" />
          </button>
        );
      })}
    </div>
  );

  const renderStepGlyph = (stepId: number, completed: boolean) => {
    if (completed) {
      return (
        <span className="w-11 h-11 rounded-full bg-gradient-to-br from-[#00E3F5] to-[#0086C9] text-white flex items-center justify-center shadow-[0_4px_10px_rgba(0,150,210,0.35)] shrink-0">
          <Check className="w-5 h-5 stroke-[2.5]" />
        </span>
      );
    }

    const mod = stepId % 3;
    return (
      <span className="w-11 h-11 rounded-full bg-gradient-to-br from-[#EAF2FA] to-[#D4E2F0] shadow-[3px_3px_7px_#C5D1DF,-3px_-3px_7px_#FFFFFF] flex items-center justify-center shrink-0">
        {mod === 1 && (
          <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#00E3F5] to-[#0088CC] text-white flex items-center justify-center">
            <Droplets className="w-3.5 h-3.5" />
          </span>
        )}
        {mod === 2 && (
          <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#00D8F0] to-[#0084C7] text-white flex items-center justify-center">
            <Pill className="w-3.5 h-3.5" />
          </span>
        )}
        {mod === 0 && (
          <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#00E0F5] to-[#0090D0] text-white flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
        )}
      </span>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Life Lines Neomorphic UI Showcase
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            <span>Pearlescent Soft-UI + Cyan-Cerulean Clinical Theme</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums text-slate-700">
              Day {selectedDay}/{plan.durationDays} ({completionPct}% complete)
            </span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>All 3 screens interactive &amp; synced</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            role="group"
            aria-label="Ingredient display language"
          >
            <button
              type="button"
              onClick={() => setShowLocalNames(false)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                !showLocalNames
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English Names
            </button>
            <button
              type="button"
              onClick={() => setShowLocalNames(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                showLocalNames
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Local Names
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenStage12Source}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#0088CC] rounded-md hover:bg-[#0070AA] transition-colors whitespace-nowrap shrink-0"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>View Kotlin &amp; Release Code</span>
          </button>
        </div>
      </div>

      {/* Powder-Blue Clinical Soft-UI Stage hosting the 3-phone triptych */}
      <div className="rounded-[28px] bg-gradient-to-br from-[#9EC2D6] via-[#B2D0E0] to-[#94BACF] p-5 sm:p-7 lg:p-9 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7 items-stretch justify-items-center">
          {/* ==============================================================
              PHONE 1: SPLASH / WELCOME & PLAN LAUNCHER (Left screen motif)
             ============================================================== */}
          <div className="w-full max-w-[336px] min-h-[650px] rounded-[34px] bg-gradient-to-b from-[#FAFBFD] via-[#EEF2F7] to-[#E3E9F2] shadow-[16px_22px_38px_rgba(44,77,102,0.28),-6px_-6px_18px_rgba(255,255,255,0.45)] flex flex-col overflow-hidden relative">
            {/* Top user/care emblem */}
            <div className="pt-6 pb-2 flex justify-center">
              <span className="w-9 h-9 rounded-full bg-gradient-to-b from-[#00DFF4] to-[#008ED0] text-white flex items-center justify-center shadow-[0_4px_10px_rgba(0,150,210,0.25)]">
                <User className="w-5 h-5" />
              </span>
            </div>

            {/* Bold Dark Navy Brand Title */}
            <div className="text-center px-6 pt-2">
              <h2 className="text-[22px] leading-tight font-extrabold tracking-wide text-[#0D3559]">
                LIFE LINES
              </h2>
              <p className="text-[20px] leading-tight font-bold tracking-wide text-[#0D3559]">
                APP
              </p>
            </div>

            {/* Central 3D Sculpted Concave-Convex Circular Medallion */}
            <div className="flex-1 flex flex-col items-center justify-center px-6 py-4">
              <div className="w-44 h-44 rounded-full p-5 bg-gradient-to-br from-[#B8C4D4] via-[#E9EEF5] to-[#FFFFFF] shadow-[12px_14px_26px_rgba(148,165,186,0.55),-10px_-10px_22px_rgba(255,255,255,0.95)] flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-white p-3.5 shadow-[inset_4px_4px_10px_rgba(166,182,202,0.45)] flex items-center justify-center">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-[#00E5F5] via-[#00B2DC] to-[#0080C6] flex items-center justify-center relative shadow-[0_6px_14px_rgba(0,152,210,0.35)]">
                    {/* Inner capsule ring matching the reference's iconic split circle emblem */}
                    <div className="w-16 h-16 rounded-full border-[6px] border-white flex items-center justify-center relative">
                      <span className="w-full h-[5px] bg-white rounded-full" />
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-6 text-center text-xs leading-relaxed text-[#6E7F94] max-w-[230px]">
                Offline {plan.durationDays}-day, 9-step daily wellness protocol with exact
                alarms &amp; symptom tracking.
              </p>
              <p className="mt-2 text-xs font-mono tabular-nums font-semibold text-[#0D3559]">
                Day {selectedDay} · {completedIds.size}/{activeSteps.length} Steps Done
              </p>
            </div>

            {/* Bottom Curved Vibrant Cyan-to-Cerulean Wave Drawer */}
            <div className="mt-2 pt-7 pb-6 px-6 rounded-t-[44px] bg-gradient-to-br from-[#00E5F5] via-[#00B8E2] to-[#0085CA] shadow-[0_-8px_24px_rgba(0,152,210,0.22)] flex flex-col items-center gap-4">
              <button
                type="button"
                onClick={() => setMiddleDockTab('today')}
                className="w-full h-12 rounded-full bg-gradient-to-b from-[#FFFFFF] via-[#F1F5FA] to-[#CFD9E6] text-[#0D3559] font-extrabold text-sm tracking-wider shadow-[0_8px_18px_rgba(0,82,135,0.28),inset_0_2px_3px_#FFFFFF] transition-transform duration-150 active:scale-[0.98]"
              >
                CONTINUE DAY {selectedDay}
              </button>

              <div className="text-center space-y-0.5">
                <p className="text-[11px] text-white/85">
                  Switch cycle duration ({plan.durationDays} days active)
                </p>
                <button
                  type="button"
                  onClick={() =>
                    handleDurationChange(plan.durationDays === 45 ? 50 : 45)
                  }
                  className="text-xs font-bold text-white hover:underline"
                >
                  Switch to {plan.durationDays === 45 ? '50-Day' : '45-Day'} Plan
                </button>
              </div>
            </div>
          </div>

          {/* ==============================================================
              PHONE 2: DAILY STEPS LIST (Middle screen motif)
             ============================================================== */}
          <div className="w-full max-w-[336px] min-h-[650px] rounded-[34px] bg-gradient-to-b from-[#FAFBFD] via-[#EEF2F7] to-[#E2E8F2] shadow-[16px_22px_38px_rgba(44,77,102,0.28),-6px_-6px_18px_rgba(255,255,255,0.45)] flex flex-col overflow-hidden">
            {/* Top Header + Curved Cyan Arch Ribbon */}
            <div className="pt-5 pb-3 flex justify-center bg-[#F8FAFD]">
              <span className="w-9 h-9 rounded-full bg-gradient-to-b from-[#00DFF4] to-[#008ED0] text-white flex items-center justify-center shadow-[0_4px_10px_rgba(0,150,210,0.25)]">
                <User className="w-5 h-5" />
              </span>
            </div>

            <div className="bg-gradient-to-r from-[#00E5F5] via-[#00B4DF] to-[#0082C8] pt-3 rounded-t-[28px] -mt-1">
              <div className="bg-gradient-to-b from-[#FAFBFD] to-[#EEF2F8] rounded-t-[28px] px-4 pt-4 pb-2">
                {/* Recessed Soft-Silver Pill Search Bar */}
                <div className="relative flex items-center rounded-full bg-gradient-to-b from-[#C7D1DF] via-[#E5EBF3] to-[#F7FAFD] px-4 h-10 shadow-[inset_0_2px_5px_rgba(128,146,170,0.35),0_2px_4px_rgba(255,255,255,0.9)]">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search steps or ingredients..."
                    aria-label="Search daily routine steps"
                    className="w-full bg-transparent text-xs font-medium text-[#0D3559] placeholder:text-[#4F6680] focus:outline-none pr-6"
                  />
                  <Search className="w-4 h-4 text-[#0D3559] absolute right-3.5 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Scrollable Center Content switched by Bottom Dock */}
            <div className="flex-1 overflow-y-auto max-h-[430px] px-4 py-2 space-y-3">
              {middleDockTab === 'today' && (
                <>
                  {filteredSteps.map((step) => {
                    const isDone = completedIds.has(step.stepId);
                    const effectiveTime =
                      plan.stepTimeOverrides?.[step.stepId] ?? step.time;
                    const subText = (
                      showLocalNames ? step.ingredientsLocal : step.ingredientsEnglish
                    ).join(', ');

                    return (
                      <button
                        key={step.stepId}
                        type="button"
                        onClick={() =>
                          onToggleCompletion(selectedDay, step.stepId, !isDone)
                        }
                        className={`w-full text-left rounded-[22px] px-3.5 py-3 flex items-center gap-3 transition-all duration-150 active:scale-[0.99] ${
                          isDone
                            ? 'bg-gradient-to-b from-[#DCE5F0] via-[#EBF0F7] to-[#F5F8FC] shadow-[inset_3px_3px_8px_#C2CEDC,inset_-3px_-3px_8px_#FFFFFF]'
                            : 'bg-gradient-to-b from-[#CFD9E6]/75 via-[#E9EEF6] to-[#FAFBFD] shadow-[5px_7px_14px_rgba(148,165,186,0.45),-4px_-4px_10px_rgba(255,255,255,0.95)]'
                        }`}
                      >
                        {renderStepGlyph(step.stepId, isDone)}

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-bold text-[#0D3559] truncate ${
                              isDone ? 'line-through opacity-70' : ''
                            }`}
                          >
                            {step.title}
                          </p>
                          <p className="text-[11px] text-[#5B7088] truncate mt-0.5">
                            {subText}
                          </p>
                        </div>

                        <span className="text-sm font-extrabold font-mono tabular-nums text-[#0D3559] shrink-0">
                          {effectiveTime}
                        </span>
                      </button>
                    );
                  })}

                  {filteredSteps.length === 0 && (
                    <div className="rounded-[22px] p-5 text-center bg-white/70 text-xs text-[#5B7088]">
                      No steps match “{searchQuery}”.
                    </div>
                  )}
                </>
              )}

              {(middleDockTab === 'history' || middleDockTab === 'stats') && (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-[#0D3559] px-1">
                    Day-by-Day Adherence
                  </p>
                  {recentSummaries.map((item) => {
                    const pct = Math.round(
                      (item.completedCount / Math.max(1, item.totalStepsCount)) * 100
                    );
                    return (
                      <button
                        key={item.dayNumber}
                        type="button"
                        onClick={() => {
                          onSelectDay(item.dayNumber);
                          setMiddleDockTab('today');
                        }}
                        className="w-full text-left rounded-[22px] px-4 py-3 flex items-center justify-between bg-gradient-to-b from-[#CFD9E6]/75 via-[#E9EEF6] to-[#FAFBFD] shadow-[5px_7px_14px_rgba(148,165,186,0.45),-4px_-4px_10px_rgba(255,255,255,0.95)]"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#0D3559]">
                            Day {item.dayNumber}
                          </p>
                          <p className="text-[11px] text-[#5B7088]">
                            {item.completedCount}/{item.totalStepsCount} completed ·{' '}
                            {item.symptomLog
                              ? `Pain ${item.symptomLog.painScore}/10`
                              : 'No pain log'}
                          </p>
                        </div>
                        <span className="text-sm font-extrabold font-mono tabular-nums text-[#0086C9]">
                          {pct}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {(middleDockTab === 'alarms' || middleDockTab === 'settings') && (
                <div className="space-y-3 pt-1">
                  <div className="rounded-[22px] p-4 bg-gradient-to-b from-[#CFD9E6]/75 via-[#E9EEF6] to-[#FAFBFD] shadow-[5px_7px_14px_rgba(148,165,186,0.45),-4px_-4px_10px_rgba(255,255,255,0.95)] flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#0D3559]">Exact Step Alarms</p>
                      <p className="text-[11px] text-[#5B7088]">
                        {alarmsEnabled
                          ? '9 daily alarms active via AlarmManager'
                          : 'Reminders paused'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAlarmsEnabled((v) => !v)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                        alarmsEnabled
                          ? 'bg-gradient-to-r from-[#00D8F0] to-[#0086C9] text-white'
                          : 'bg-[#D5DFEB] text-[#0D3559]'
                      }`}
                    >
                      {alarmsEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  <div className="rounded-[22px] p-4 bg-gradient-to-b from-[#CFD9E6]/75 via-[#E9EEF6] to-[#FAFBFD] shadow-[5px_7px_14px_rgba(148,165,186,0.45),-4px_-4px_10px_rgba(255,255,255,0.95)] flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#0D3559]">CalendarContract Sync</p>
                      <p className="text-[11px] text-[#5B7088]">
                        {calendarEnabled
                          ? 'READ/WRITE_CALENDAR synced'
                          : 'Local Room storage only'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCalendarEnabled((v) => !v)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                        calendarEnabled
                          ? 'bg-gradient-to-r from-[#00D8F0] to-[#0086C9] text-white'
                          : 'bg-[#D5DFEB] text-[#0D3559]'
                      }`}
                    >
                      {calendarEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {renderBottomDock(
              middleDockTab,
              setMiddleDockTab,
              'Daily Steps bottom navigation'
            )}
          </div>

          {/* ==============================================================
              PHONE 3: CARE PROFILE, ACCORDIONS & QUICK ACTIONS (Right screen motif)
             ============================================================== */}
          <div className="w-full max-w-[336px] min-h-[650px] rounded-[34px] bg-gradient-to-b from-[#FAFBFD] via-[#EEF2F7] to-[#E2E8F2] shadow-[16px_22px_38px_rgba(44,77,102,0.28),-6px_-6px_18px_rgba(255,255,255,0.45)] flex flex-col overflow-hidden">
            {/* Top Header + Curved Cyan Arch Ribbon */}
            <div className="pt-5 pb-3 flex justify-center bg-[#F8FAFD]">
              <span className="w-9 h-9 rounded-full bg-gradient-to-b from-[#00DFF4] to-[#008ED0] text-white flex items-center justify-center shadow-[0_4px_10px_rgba(0,150,210,0.25)]">
                <User className="w-5 h-5" />
              </span>
            </div>

            <div className="bg-gradient-to-r from-[#00E5F5] via-[#00B4DF] to-[#0082C8] pt-3 rounded-t-[28px] -mt-1">
              <div className="bg-gradient-to-b from-[#FAFBFD] to-[#EEF2F8] rounded-t-[28px] px-5 pt-4 pb-2 relative">
                {/* Top-right floating cyan menu button matching reference */}
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(openAccordion === 'plan' ? 'symptom' : 'plan')
                  }
                  aria-label="Toggle care profile sections"
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00DFF4] to-[#0088CC] text-white flex items-center justify-center shadow-[0_4px_10px_rgba(0,145,205,0.35)] absolute right-4 top-4"
                >
                  <Menu className="w-4 h-4" />
                </button>

                {/* Sculpted Circular Medallion */}
                <div className="flex flex-col items-center">
                  <div className="w-24 h-24 rounded-full p-2.5 bg-gradient-to-br from-[#B8C4D4] via-[#E9EEF5] to-[#FFFFFF] shadow-[8px_10px_18px_rgba(148,165,186,0.5),-6px_-6px_14px_rgba(255,255,255,0.95)] flex items-center justify-center">
                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center shadow-[inset_2px_2px_6px_rgba(166,182,202,0.4)]">
                      <HeartPulse className="w-10 h-10 text-[#00A8D6]" />
                    </div>
                  </div>

                  <h3 className="mt-3 text-base font-extrabold text-[#0D3559]">
                    Day {selectedDay} · Life Lines
                  </h3>
                  <p className="text-xs font-medium text-[#3D5570]">
                    Pain Score {symptomLog ? `${symptomLog.painScore}/10` : 'Unlogged'} ·{' '}
                    {plan.durationDays}-Day Cycle
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#5B7088]">
                    <MapPin className="w-3 h-3 text-[#00B2DC]" />
                    <span>Offline Room DB · Start {plan.startDate}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Expandable Silver Neomorphic Accordions + 3 Circular Quick Actions */}
            <div className="flex-1 overflow-y-auto max-h-[345px] px-5 py-2 space-y-3">
              {/* Accordion 1: Plan Configuration */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(openAccordion === 'plan' ? null : 'plan')
                  }
                  className="w-full h-11 rounded-full px-4 bg-gradient-to-b from-[#C7D1DF] via-[#E6ECF4] to-[#F9FBFD] shadow-[inset_0_2px_5px_rgba(128,146,170,0.32),0_3px_8px_rgba(255,255,255,0.9)] flex items-center justify-between text-xs font-bold text-[#0D3559]"
                >
                  <span>Cycle Plan ({plan.durationDays} Days)</span>
                  {openAccordion === 'plan' ? (
                    <ChevronUp className="w-4 h-4 text-[#0D3559]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#0D3559]" />
                  )}
                </button>

                {openAccordion === 'plan' && (
                  <div className="rounded-2xl p-3 bg-white/80 shadow-[inset_2px_2px_6px_#CFD9E6] space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      {([45, 50] as const).map((days) => (
                        <button
                          key={days}
                          type="button"
                          onClick={() => handleDurationChange(days)}
                          className={`h-9 rounded-full text-xs font-bold transition-all ${
                            plan.durationDays === days
                              ? 'bg-gradient-to-r from-[#00D8F0] to-[#0086C9] text-white shadow-sm'
                              : 'bg-[#E8EEF6] text-[#0D3559]'
                          }`}
                        >
                          {days} Days
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onSelectDay(Math.max(1, selectedDay - 1))}
                        disabled={selectedDay <= 1}
                        className="px-3 py-1 rounded-full bg-[#E8EEF6] text-[11px] font-bold text-[#0D3559] disabled:opacity-40"
                      >
                        Prev Day
                      </button>
                      <span className="text-[11px] font-mono font-bold text-[#0D3559]">
                        Day {selectedDay}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onSelectDay(Math.min(plan.durationDays, selectedDay + 1))
                        }
                        disabled={selectedDay >= plan.durationDays}
                        className="px-3 py-1 rounded-full bg-[#E8EEF6] text-[11px] font-bold text-[#0D3559] disabled:opacity-40"
                      >
                        Next Day
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Accordion 2: Symptom Check-In */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(openAccordion === 'symptom' ? null : 'symptom')
                  }
                  className="w-full h-11 rounded-full px-4 bg-gradient-to-b from-[#C7D1DF] via-[#E6ECF4] to-[#F9FBFD] shadow-[inset_0_2px_5px_rgba(128,146,170,0.32),0_3px_8px_rgba(255,255,255,0.9)] flex items-center justify-between text-xs font-bold text-[#0D3559]"
                >
                  <span>Daily Pain Score ({painScore}/10)</span>
                  {openAccordion === 'symptom' ? (
                    <ChevronUp className="w-4 h-4 text-[#0D3559]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#0D3559]" />
                  )}
                </button>

                {openAccordion === 'symptom' && (
                  <div className="rounded-2xl p-3 bg-white/80 shadow-[inset_2px_2px_6px_#CFD9E6] space-y-2.5">
                    <div className="grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                        <button
                          key={score}
                          type="button"
                          onClick={() => setPainScore(score)}
                          className={`h-8 rounded-full text-xs font-mono font-bold transition-all ${
                            painScore === score
                              ? 'bg-gradient-to-br from-[#00DFF4] to-[#0082C8] text-white shadow-sm'
                              : 'bg-[#E6EDF5] text-[#0D3559]'
                          }`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add symptom note..."
                      aria-label="Symptom notes"
                      className="w-full h-9 rounded-full px-3 text-xs text-[#0D3559] bg-[#EEF3F9] shadow-[inset_1px_2px_4px_#CBD6E3] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveSymptom}
                      className="w-full h-9 rounded-full bg-gradient-to-r from-[#00D8F0] to-[#0084C7] text-white text-xs font-bold shadow-[0_4px_10px_rgba(0,138,205,0.3)]"
                    >
                      Save Check-In
                    </button>
                  </div>
                )}
              </div>

              {feedbackBanner && (
                <p className="text-[11px] font-semibold text-center text-[#007BB8]">
                  {feedbackBanner}
                </p>
              )}

              {/* Row of 3 Circular Neomorphic Quick-Action Medallions (exact Screen 3 motif) */}
              <div className="pt-2 grid grid-cols-3 gap-3 text-center">
                {[
                  {
                    label: alarmsEnabled ? 'Alarms On' : 'Alarms Off',
                    icon: Bell,
                    onClick: () => {
                      const next = !alarmsEnabled;
                      setAlarmsEnabled(next);
                      setFeedbackBanner(
                        next
                          ? 'Exact step alarms enabled.'
                          : 'Step alarms paused.'
                      );
                    },
                  },
                  {
                    label: 'Check-In',
                    icon: HeartPulse,
                    onClick: () => setOpenAccordion('symptom'),
                  },
                  {
                    label: calendarEnabled ? 'Calendar' : 'Sync Off',
                    icon: Calendar,
                    onClick: () => {
                      const next = !calendarEnabled;
                      setCalendarEnabled(next);
                      setFeedbackBanner(
                        next
                          ? 'CalendarContract sync enabled.'
                          : 'CalendarContract sync paused.'
                      );
                    },
                  },
                ].map((action) => {
                  const ActionIcon = action.icon;
                  return (
                    <button
                      key={action.label}
                      type="button"
                      onClick={action.onClick}
                      className="flex flex-col items-center gap-1.5 group"
                    >
                      <span className="w-16 h-16 rounded-full p-2 bg-gradient-to-br from-[#C8D3E1] via-[#EDF2F8] to-[#FFFFFF] shadow-[6px_8px_14px_rgba(148,165,186,0.5),-5px_-5px_12px_rgba(255,255,255,0.95)] flex items-center justify-center transition-transform duration-150 group-active:scale-95">
                        <span className="w-full h-full rounded-full bg-gradient-to-br from-[#00E3F5] via-[#00B2DC] to-[#0082C8] text-white flex items-center justify-center shadow-[0_4px_10px_rgba(0,150,210,0.35)]">
                          <ActionIcon className="w-5 h-5" />
                        </span>
                      </span>
                      <span className="text-[11px] font-bold text-[#0D3559] whitespace-nowrap">
                        {action.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {renderBottomDock(
              rightDockTab,
              (tab) => {
                setRightDockTab(tab);
                if (tab === 'history' || tab === 'stats') {
                  setMiddleDockTab(tab);
                } else if (tab === 'alarms' || tab === 'settings') {
                  setMiddleDockTab(tab);
                } else {
                  setMiddleDockTab('today');
                }
              },
              'Care profile bottom navigation'
            )}
          </div>
        </div>
      </div>

      {/* Design System & Stage 12 Release Parity Bar */}
      <section className="border border-slate-200 rounded-xl bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Jetpack Compose Theme &amp; Stage 12 Release Parity
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              This exact cyan-cerulean + pearlescent silver neomorphic palette is encoded in{' '}
              <span className="font-mono text-slate-700">ui/theme/Color.kt</span> and{' '}
              <span className="font-mono text-slate-700">ui/theme/NeomorphicSurface.kt</span>{' '}
              inside the signed Stage 12 Android bundle.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenStage12Source}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Info className="w-3.5 h-3.5 text-[#0088CC]" />
            <span>Inspect Compose Theme &amp; ProGuard</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Primary Gradient</p>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#00E5F5] to-[#0082C8] shrink-0" />
              <span className="text-xs font-mono text-slate-900">#00E5F5 → #0082C8</span>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Pearlescent Surface</p>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-gradient-to-b from-[#FAFBFD] to-[#DCE4F0] border border-slate-200 shrink-0" />
              <span className="text-xs font-mono text-slate-900">#FAFBFD → #DCE4F0</span>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Clinical Navy Ink</p>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#0D3559] shrink-0" />
              <span className="text-xs font-mono text-slate-900">#0D3559 / #5B7088</span>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Signed Release AAB</p>
            <p className="text-xs font-mono text-slate-900">
              v1.0.0 · R8 Minified · Room/Hilt Safe
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
