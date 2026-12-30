import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Trash2,
} from 'lucide-react';
import { PlanConfig, StepCompletion, StepItem, SymptomLog } from '../types/routine';
import { getEffectiveStepTime } from '../data/routineStore';

interface TodayViewProps {
  plan: PlanConfig;
  selectedDay: number;
  todayDayNumber: number;
  steps: StepItem[];
  completions: StepCompletion[];
  symptomLog: SymptomLog | null;
  onSelectDay: (day: number) => void;
  onToggleCompletion: (dayNumber: number, stepId: number, completed: boolean) => void;
  onSaveSymptom: (log: { dayNumber: number; painScore: number; notes: string | null }) => void;
  onDeleteSymptom: (dayNumber: number) => void;
}

type StepFilter = 'all' | 'remaining' | 'completed';

function formatShortTime(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getPainSeverityLabel(score: number): { label: string; colorClass: string } {
  if (score <= 3) {
    return { label: 'Mild', colorClass: 'text-emerald-700' };
  }
  if (score <= 6) {
    return { label: 'Moderate', colorClass: 'text-amber-700' };
  }
  return { label: 'Elevated', colorClass: 'text-red-700' };
}

export const TodayView: React.FC<TodayViewProps> = ({
  plan,
  selectedDay,
  todayDayNumber,
  steps,
  completions,
  symptomLog,
  onSelectDay,
  onToggleCompletion,
  onSaveSymptom,
  onDeleteSymptom,
}) => {
  const [filter, setFilter] = useState<StepFilter>('all');
  const [expandedStepId, setExpandedStepId] = useState<number | null>(1);
  const [painScore, setPainScore] = useState<number>(symptomLog?.painScore ?? 3);
  const [notes, setNotes] = useState<string>(symptomLog?.notes ?? '');
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  useEffect(() => {
    setPainScore(symptomLog?.painScore ?? 3);
    setNotes(symptomLog?.notes ?? '');
    setSavedNotice(false);
  }, [selectedDay, symptomLog]);

  const activeSteps = useMemo(
    () => steps.filter((s) => s.isActive).sort((a, b) => a.stepId - b.stepId),
    [steps]
  );

  const completionMap = useMemo(() => {
    const map = new Map<number, StepCompletion>();
    for (const c of completions) {
      if (c.dayNumber === selectedDay) {
        map.set(c.stepId, c);
      }
    }
    return map;
  }, [completions, selectedDay]);

  const completedCount = useMemo(
    () => activeSteps.filter((s) => completionMap.get(s.stepId)?.completed).length,
    [activeSteps, completionMap]
  );

  const nextRemainingStep = useMemo(
    () => activeSteps.find((s) => !completionMap.get(s.stepId)?.completed) ?? null,
    [activeSteps, completionMap]
  );

  const filteredSteps = useMemo(() => {
    return activeSteps.filter((step) => {
      const done = Boolean(completionMap.get(step.stepId)?.completed);
      if (filter === 'remaining') return !done;
      if (filter === 'completed') return done;
      return true;
    });
  }, [activeSteps, completionMap, filter]);

  const completionPct =
    activeSteps.length > 0 ? Math.round((completedCount / activeSteps.length) * 100) : 0;

  const handleSaveSymptom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = notes.trim();
    onSaveSymptom({
      dayNumber: selectedDay,
      painScore,
      notes: trimmed.length > 0 ? trimmed : null,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const severity = getPainSeverityLabel(painScore);

  return (
    <div className="space-y-8">
      {/* Header row with day selector */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Day {selectedDay} Routine
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            <span>{plan.durationDays}-day plan</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>Started {plan.startDate}</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>{selectedDay === todayDayNumber ? 'Current day' : `Today is Day ${todayDayNumber}`}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selectedDay !== todayDayNumber && (
            <button
              type="button"
              onClick={() => onSelectDay(todayDayNumber)}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Jump to Today
            </button>
          )}
          <div className="inline-flex items-center border border-slate-200 rounded-md bg-white">
            <button
              type="button"
              onClick={() => onSelectDay(Math.max(1, selectedDay - 1))}
              disabled={selectedDay <= 1}
              aria-label="Previous day"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-sm font-medium text-slate-900 font-mono tabular-nums whitespace-nowrap">
              Day {selectedDay} / {plan.durationDays}
            </span>
            <button
              type="button"
              onClick={() => onSelectDay(Math.min(plan.durationDays, selectedDay + 1))}
              disabled={selectedDay >= plan.durationDays}
              aria-label="Next day"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Flat 4-column summary strip (single hairline border, no nested cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-white">
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500">Steps Completed</p>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {completedCount}/{activeSteps.length}
            </span>
            <span className="text-xs font-medium text-emerald-700 font-mono tabular-nums">
              {completionPct}%
            </span>
          </div>
        </div>

        <div className="p-4">
          <p className="text-xs font-medium text-slate-500">Plan Progress</p>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              Day {selectedDay}
            </span>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              of {plan.durationDays}
            </span>
          </div>
        </div>

        <div className="p-4">
          <p className="text-xs font-medium text-slate-500">Logged Pain Score</p>
          <div className="mt-1.5 flex items-baseline gap-2">
            {symptomLog ? (
              <>
                <span className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
                  {symptomLog.painScore}/10
                </span>
                <span
                  className={`text-xs font-medium ${getPainSeverityLabel(symptomLog.painScore).colorClass}`}
                >
                  {getPainSeverityLabel(symptomLog.painScore).label}
                </span>
              </>
            ) : (
              <span className="text-sm font-medium text-slate-400">Not logged yet</span>
            )}
          </div>
        </div>

        <div className="p-4">
          <p className="text-xs font-medium text-slate-500">Next Scheduled Step</p>
          <div className="mt-1.5">
            {nextRemainingStep ? (
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="text-sm font-semibold text-slate-900 font-mono tabular-nums shrink-0">
                  {getEffectiveStepTime(nextRemainingStep, plan)}
                </span>
                <span className="text-xs text-slate-600 truncate">
                  {nextRemainingStep.title}
                </span>
              </div>
            ) : (
              <span className="text-sm font-medium text-emerald-700">All steps complete</span>
            )}
          </div>
        </div>
      </div>

      {/* Main 2-column workspace: Checklist (left) + Daily Symptom Log (right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        <section className="xl:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">Daily Steps</h2>
            <div
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
              role="tablist"
              aria-label="Filter daily steps"
            >
              {(
                [
                  { id: 'all', label: `All (${activeSteps.length})` },
                  { id: 'remaining', label: `Remaining (${activeSteps.length - completedCount})` },
                  { id: 'completed', label: `Completed (${completedCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    filter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredSteps.length === 0 ? (
            <div className="border border-slate-200 rounded-lg p-8 text-center">
              <p className="text-sm font-medium text-slate-900">
                {filter === 'remaining'
                  ? `All ${activeSteps.length} steps for Day ${selectedDay} are complete.`
                  : 'No completed steps recorded for this day yet.'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Switch back to All steps to review ingredients and preparation notes.
              </p>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="mt-4 px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
              >
                Show All Steps
              </button>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 bg-white">
              {filteredSteps.map((step) => {
                const completion = completionMap.get(step.stepId);
                const isDone = Boolean(completion?.completed);
                const isExpanded = expandedStepId === step.stepId;
                const effectiveTime = getEffectiveStepTime(step, plan);
                const hasOverride = Boolean(
                  plan.stepTimeOverrides?.[step.stepId] &&
                    plan.stepTimeOverrides?.[step.stepId] !== step.time
                );

                return (
                  <div key={step.stepId} className="transition-colors">
                    <div className="flex items-center gap-3.5 px-4 py-3.5 hover:bg-slate-50/70">
                      <button
                        type="button"
                        onClick={() => onToggleCompletion(selectedDay, step.stepId, !isDone)}
                        aria-label={`Mark step ${step.stepId} ${step.title} as ${
                          isDone ? 'incomplete' : 'complete'
                        }`}
                        className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isDone
                            ? 'bg-emerald-700 border-emerald-700 text-white'
                            : 'bg-white border-slate-300 text-transparent hover:border-emerald-600'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedStepId(isExpanded ? null : step.stepId)}
                        className="flex-1 min-w-0 text-left flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-2.5">
                            <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                              0{step.stepId}
                            </span>
                            <span
                              className={`text-sm font-medium truncate ${
                                isDone ? 'text-slate-500 line-through' : 'text-slate-900'
                              }`}
                            >
                              {step.title}
                            </span>
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-700">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {effectiveTime}
                            </span>
                            {hasOverride && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-amber-700">Override (base {step.time})</span>
                              </>
                            )}
                            {isDone && completion?.completedAt && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-emerald-700 font-mono tabular-nums">
                                  Done at {formatShortTime(completion.completedAt)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <span className="text-slate-400 shrink-0">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </span>
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-1 pl-14 bg-slate-50/50 border-t border-slate-100 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                          <div>
                            <p className="text-xs font-medium text-slate-500 mb-1.5">
                              Ingredients (English)
                            </p>
                            <ul className="space-y-1 text-sm text-slate-800">
                              {step.ingredientsEnglish.map((item, idx) => (
                                <li key={idx} className="leading-relaxed">
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-slate-500 mb-1.5">
                              Ingredients (Local)
                            </p>
                            <ul className="space-y-1 text-sm text-slate-800">
                              {step.ingredientsLocal.map((item, idx) => (
                                <li key={idx} className="leading-relaxed">
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        <div className="pt-3 border-t border-slate-200/70">
                          <p className="text-xs font-medium text-slate-500 mb-1">
                            Preparation Note
                          </p>
                          <p className="text-sm text-slate-700 leading-relaxed">
                            {step.prepNote || 'No preparation note specified.'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right column: Daily Symptom & Pain Score Log */}
        <aside className="xl:col-span-4 border border-slate-200 rounded-lg p-5 bg-white">
          <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Symptom Log</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Day {selectedDay} · Pain score 1 to 10
              </p>
            </div>
            {symptomLog && (
              <button
                type="button"
                onClick={() => onDeleteSymptom(selectedDay)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-700 transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>

          <form onSubmit={handleSaveSymptom} className="mt-5 space-y-5">
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label className="text-xs font-medium text-slate-700">Pain Score</label>
                <span className={`text-xs font-medium font-mono tabular-nums ${severity.colorClass}`}>
                  {painScore}/10 · {severity.label}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => {
                  const selected = painScore === score;
                  return (
                    <button
                      key={score}
                      type="button"
                      onClick={() => setPainScore(score)}
                      className={`h-10 rounded-md text-sm font-mono tabular-nums font-medium border transition-colors ${
                        selected
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      {score}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                <span>1 Mild</span>
                <span>5 Moderate</span>
                <span>10 Severe</span>
              </div>
            </div>

            <div>
              <label
                htmlFor="symptom-notes"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Daily Notes
              </label>
              <textarea
                id="symptom-notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Record digestion, stiffness, energy levels, or step timing adjustments..."
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-emerald-700 rounded-md hover:bg-emerald-800 transition-colors whitespace-nowrap"
              >
                {symptomLog ? 'Update Log' : 'Save Log'}
              </button>
              {savedNotice && (
                <span className="text-xs font-medium text-emerald-700">Saved to Day {selectedDay}</span>
              )}
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
};
