import React, { useState } from 'react';
import { Calendar, Check, Pencil, RotateCcw, X } from 'lucide-react';
import { PlanConfig, PlanDuration, StepItem } from '../types/routine';
import { generateCalendarIcs, getEffectiveStepTime } from '../data/routineStore';

interface PlanConfigViewProps {
  plan: PlanConfig;
  steps: StepItem[];
  onUpdatePlan: (plan: PlanConfig) => void;
  onUpdateStep: (step: StepItem) => void;
}

export const PlanConfigView: React.FC<PlanConfigViewProps> = ({
  plan,
  steps,
  onUpdatePlan,
  onUpdateStep,
}) => {
  const [editingStepId, setEditingStepId] = useState<number | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftTime, setDraftTime] = useState('');
  const [draftEnglish, setDraftEnglish] = useState('');
  const [draftLocal, setDraftLocal] = useState('');
  const [draftPrep, setDraftPrep] = useState('');
  const [calendarExported, setCalendarExported] = useState(false);

  const sortedSteps = [...steps].sort((a, b) => a.stepId - b.stepId);

  const handleStartDateChange = (startDate: string) => {
    if (!startDate) return;
    onUpdatePlan({ ...plan, startDate });
  };

  const handleDurationChange = (durationDays: PlanDuration) => {
    onUpdatePlan({ ...plan, durationDays });
  };

  const handleOverrideTime = (stepId: number, newTime: string, defaultTime: string) => {
    const nextOverrides: Record<number, string> = { ...(plan.stepTimeOverrides ?? {}) };
    if (!newTime || newTime === defaultTime) {
      delete nextOverrides[stepId];
    } else {
      nextOverrides[stepId] = newTime;
    }
    onUpdatePlan({
      ...plan,
      stepTimeOverrides: Object.keys(nextOverrides).length > 0 ? nextOverrides : null,
    });
  };

  const handleClearOverrides = () => {
    onUpdatePlan({ ...plan, stepTimeOverrides: null });
  };

  const beginEditStep = (step: StepItem) => {
    setEditingStepId(step.stepId);
    setDraftTitle(step.title);
    setDraftTime(step.time);
    setDraftEnglish(step.ingredientsEnglish.join('\n'));
    setDraftLocal(step.ingredientsLocal.join('\n'));
    setDraftPrep(step.prepNote ?? '');
  };

  const saveEditStep = (step: StepItem) => {
    const cleanedEnglish = draftEnglish
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanedLocal = draftLocal
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    onUpdateStep({
      ...step,
      title: draftTitle.trim() || step.title,
      time: draftTime || step.time,
      ingredientsEnglish: cleanedEnglish.length > 0 ? cleanedEnglish : step.ingredientsEnglish,
      ingredientsLocal: cleanedLocal.length > 0 ? cleanedLocal : step.ingredientsLocal,
      prepNote: draftPrep.trim() || null,
    });
    setEditingStepId(null);
  };

  const handleExportIcs = () => {
    const ics = generateCalendarIcs(plan, steps);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `routine-planner-${plan.durationDays}d-${plan.startDate}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setCalendarExported(true);
    window.setTimeout(() => setCalendarExported(false), 2400);
  };

  const overrideCount = Object.keys(plan.stepTimeOverrides ?? {}).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Plan &amp; Steps Configuration
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage PlanConfigEntity duration, per-step time overrides, and all 9 StepEntity definitions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportIcs}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          {calendarExported ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-700" />
              Exported .ics Calendar
            </>
          ) : (
            <>
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              Export Calendar (.ics)
            </>
          )}
        </button>
      </div>

      {/* PlanConfigEntity controls */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 border border-slate-200 rounded-lg p-6 bg-white">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Active Plan Configuration</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Mirrors <span className="font-mono text-slate-700">plan_config</span> Room table
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="plan-start-date"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Start Date
              </label>
              <input
                id="plan-start-date"
                type="date"
                value={plan.startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Plan Duration
              </span>
              <div className="inline-flex w-full p-1 bg-slate-100 rounded-lg">
                {([45, 50] as const).map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => handleDurationChange(days)}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      plan.durationDays === days
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {days} Days
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <div>
              <p className="text-sm font-medium text-slate-900">Plan Status</p>
              <p className="text-xs text-slate-500">
                Active plans drive daily alarm rescheduling on device boot.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onUpdatePlan({ ...plan, isActive: !plan.isActive })}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                plan.isActive
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              {plan.isActive ? 'Active Plan' : 'Paused'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 lg:border-l lg:border-slate-200 lg:pl-6 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-700">
                stepTimeOverrides JSON ({overrideCount} active)
              </p>
              {overrideCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearOverrides}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear
                </button>
              )}
            </div>
            <pre className="mt-2 p-3 rounded-md bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 overflow-x-auto leading-relaxed">
              {plan.stepTimeOverrides ? JSON.stringify(plan.stepTimeOverrides, null, 2) : 'null'}
            </pre>
          </div>
          <p className="text-xs text-slate-500">
            Adjust any step&apos;s override time below to update this JSON payload without changing the step&apos;s default schedule.
          </p>
        </div>
      </section>

      {/* 9-Step Definitions Table */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-base font-semibold text-slate-900">Routine Steps (1 to 9)</h2>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {steps.filter((s) => s.isActive).length} of {steps.length} active
          </span>
        </div>

        <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 bg-white">
          {sortedSteps.map((step) => {
            const isEditing = editingStepId === step.stepId;
            const effectiveTime = getEffectiveStepTime(step, plan);
            const hasOverride = Boolean(
              plan.stepTimeOverrides?.[step.stepId] &&
                plan.stepTimeOverrides?.[step.stepId] !== step.time
            );

            return (
              <div key={step.stepId} className="p-4">
                {!isEditing ? (
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2.5">
                        <span className="text-xs font-mono tabular-nums text-slate-400">
                          0{step.stepId}
                        </span>
                        <span
                          className={`text-sm font-medium ${
                            step.isActive ? 'text-slate-900' : 'text-slate-400 line-through'
                          }`}
                        >
                          {step.title}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 truncate">
                        <span>Base {step.time}</span>
                        <span className="mx-1.5 text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span>{step.ingredientsEnglish.length} English ingredients</span>
                        <span className="mx-1.5 text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span>{step.ingredientsLocal.length} local equivalents</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <label className="inline-flex items-center gap-2 text-xs text-slate-600">
                        <span>Alarm</span>
                        <input
                          type="time"
                          value={effectiveTime}
                          onChange={(e) =>
                            handleOverrideTime(step.stepId, e.target.value, step.time)
                          }
                          aria-label={`Alarm time for step ${step.stepId}`}
                          className={`h-8 px-2 rounded-md border text-xs font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 ${
                            hasOverride
                              ? 'border-amber-300 bg-amber-50/50 text-amber-900'
                              : 'border-slate-200 bg-white text-slate-900'
                          }`}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => onUpdateStep({ ...step, isActive: !step.isActive })}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                          step.isActive
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-slate-50 text-slate-500'
                        }`}
                      >
                        {step.isActive ? 'Enabled' : 'Disabled'}
                      </button>

                      <button
                        type="button"
                        onClick={() => beginEditStep(step)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap"
                      >
                        <Pencil className="w-3.5 h-3.5 text-slate-400" />
                        Edit
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-900">
                        Edit Step {step.stepId}
                      </p>
                      <button
                        type="button"
                        onClick={() => setEditingStepId(null)}
                        aria-label="Cancel editing"
                        className="p-1 text-slate-400 hover:text-slate-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="sm:col-span-3">
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Step Title
                        </label>
                        <input
                          type="text"
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          className="w-full h-9 px-3 rounded-md border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Default Time
                        </label>
                        <input
                          type="time"
                          value={draftTime}
                          onChange={(e) => setDraftTime(e.target.value)}
                          className="w-full h-9 px-3 rounded-md border border-slate-200 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          English Ingredients (one per line)
                        </label>
                        <textarea
                          rows={3}
                          value={draftEnglish}
                          onChange={(e) => setDraftEnglish(e.target.value)}
                          className="w-full p-2.5 rounded-md border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Local Ingredients (one per line)
                        </label>
                        <textarea
                          rows={3}
                          value={draftLocal}
                          onChange={(e) => setDraftLocal(e.target.value)}
                          className="w-full p-2.5 rounded-md border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Preparation Note
                      </label>
                      <textarea
                        rows={2}
                        value={draftPrep}
                        onChange={(e) => setDraftPrep(e.target.value)}
                        className="w-full p-2.5 rounded-md border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => saveEditStep(step)}
                        className="px-4 py-2 text-xs font-medium text-white bg-emerald-700 rounded-md hover:bg-emerald-800 transition-colors"
                      >
                        Save Step
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingStepId(null)}
                        className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
