import {
  DayHistorySummary,
  PlanConfig,
  RoutineDatabaseState,
  StepCompletion,
  StepItem,
  SymptomLog,
} from '../types/routine';
import { createInitialDatabaseState, DEFAULT_STEPS, getTodayDateString } from './seedData';

const STORAGE_KEY = 'careplan_room_store_v2';
const LEGACY_DEMO_SYMPTOM_NOTES = new Set([
  'Baseline stiffness in the morning; felt calmer after evening lentil soup.',
  'Slight mid-afternoon flare before hydrating; chamomile steep helped sleep.',
  'Completed all 9 steps on schedule. Noticeably lower bloating after lunch.',
  'Missed ginger tonic during commute; pain held steady at moderate level.',
  'Consistent energy through afternoon; morning fennel infusion felt soothing.',
  'Woke up rested with mild tension only. Tracking ahead of schedule.',
]);
const LEGACY_DEMO_COMPLETION_KEYS = new Set(
  ([
    [1, [1, 2, 3, 4, 5, 6, 8]],
    [2, [1, 2, 3, 4, 5, 6, 8, 9]],
    [3, [1, 2, 3, 4, 5, 6, 7, 8, 9]],
    [4, [1, 2, 3, 5, 6, 7, 8, 9]],
    [5, [1, 2, 3, 4, 5, 6, 7, 8, 9]],
    [6, [1, 2, 3, 4]],
  ] as const).flatMap(([dayNumber, stepIds]) =>
    stepIds.map((stepId) => `${dayNumber}:${stepId}`)
  )
);

function clearLegacyDemoProgress(state: RoutineDatabaseState): RoutineDatabaseState {
  const sampleNotes = state.symptoms
    .map((symptom) => symptom.notes)
    .filter((note): note is string => note !== null);
  const completionKeys = state.completions.map(
    (completion) => `${completion.dayNumber}:${completion.stepId}`
  );
  const matchesDemo =
    state.planConfigs.length > 0 &&
    state.symptoms.length === LEGACY_DEMO_SYMPTOM_NOTES.size &&
    sampleNotes.length === LEGACY_DEMO_SYMPTOM_NOTES.size &&
    sampleNotes.every((note) => LEGACY_DEMO_SYMPTOM_NOTES.has(note)) &&
    new Set(sampleNotes).size === LEGACY_DEMO_SYMPTOM_NOTES.size &&
    completionKeys.length === LEGACY_DEMO_COMPLETION_KEYS.size &&
    new Set(completionKeys).size === LEGACY_DEMO_COMPLETION_KEYS.size &&
    completionKeys.every((key) => LEGACY_DEMO_COMPLETION_KEYS.has(key)) &&
    state.completions.every((completion) => completion.completed);

  if (!matchesDemo) return state;

  const activePlan = state.planConfigs.find((plan) => plan.isActive) ?? state.planConfigs[0];
  return {
    ...state,
    planConfigs: state.planConfigs.map((plan) =>
      plan.id === activePlan.id ? { ...plan, startDate: getTodayDateString() } : plan
    ),
    completions: [],
    symptoms: [],
  };
}

function migrateLegacySteps(state: RoutineDatabaseState): RoutineDatabaseState {
  const hasLegacyStep1 = state.steps.some(
    (s) => s.stepId === 1 && s.title === 'Warm Fennel & Cumin Infusion'
  );
  if (!hasLegacyStep1) return state;

  return {
    ...state,
    planConfigs: state.planConfigs.map((plan) => ({
      ...plan,
      stepTimeOverrides: null,
    })),
    steps: DEFAULT_STEPS.map((s) => ({
      ...s,
      ingredientsEnglish: [...s.ingredientsEnglish],
      ingredientsLocal: [...s.ingredientsLocal],
    })),
  };
}

export function loadDatabaseState(storageKey = STORAGE_KEY): RoutineDatabaseState {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      const initialState = createInitialDatabaseState();
      saveDatabaseState(initialState, storageKey);
      return initialState;
    }
    const parsed = JSON.parse(raw) as RoutineDatabaseState;
    if (
      !parsed ||
      !Array.isArray(parsed.planConfigs) ||
      !Array.isArray(parsed.steps) ||
      !Array.isArray(parsed.completions) ||
      !Array.isArray(parsed.symptoms)
    ) {
      const initialState = createInitialDatabaseState();
      saveDatabaseState(initialState, storageKey);
      return initialState;
    }
    const migrated = migrateLegacySteps(clearLegacyDemoProgress(parsed));
    if (migrated !== parsed) saveDatabaseState(migrated, storageKey);
    return migrated;
  } catch {
    return createInitialDatabaseState();
  }
}

export function saveDatabaseState(
  state: RoutineDatabaseState,
  storageKey = STORAGE_KEY
): boolean {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error('Unable to save routine data', error);
    return false;
  }
}

export function getActivePlan(state: RoutineDatabaseState): PlanConfig {
  const active = state.planConfigs.find((p) => p.isActive);
  return active ?? state.planConfigs[0];
}

export function calculateCurrentDayNumber(plan: PlanConfig): number {
  const [y, m, d] = plan.startDate.split('-').map(Number);
  const start = new Date(y, (m || 1) - 1, d || 1);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffMs = today.getTime() - start.getTime();
  const day = Math.floor(diffMs / 86_400_000) + 1;
  return Math.max(1, Math.min(plan.durationDays, day));
}

export function getEffectiveStepTime(step: StepItem, plan: PlanConfig): string {
  return plan.stepTimeOverrides?.[step.stepId] ?? step.time;
}

export function buildDayHistorySummaries(state: RoutineDatabaseState): DayHistorySummary[] {
  const activeStepsCount = state.steps.filter((s) => s.isActive).length;
  const completionsByDay = new Map<number, StepCompletion[]>();
  const symptomsByDay = new Map<number, SymptomLog>();

  for (const c of state.completions) {
    const arr = completionsByDay.get(c.dayNumber) ?? [];
    arr.push(c);
    completionsByDay.set(c.dayNumber, arr);
  }
  for (const sym of state.symptoms) {
    const existing = symptomsByDay.get(sym.dayNumber);
    if (!existing || sym.recordedAt >= existing.recordedAt) {
      symptomsByDay.set(sym.dayNumber, sym);
    }
  }

  const allDays = Array.from(
    new Set([...completionsByDay.keys(), ...symptomsByDay.keys()])
  ).sort((a, b) => b - a);

  return allDays.map((dayNumber) => {
    const dayCompletions = (completionsByDay.get(dayNumber) ?? []).sort(
      (a, b) => a.stepId - b.stepId
    );
    return {
      dayNumber,
      completions: dayCompletions,
      completedCount: dayCompletions.filter((c) => c.completed).length,
      totalStepsCount: activeStepsCount,
      symptomLog: symptomsByDay.get(dayNumber) ?? null,
    };
  });
}

export function generateCalendarIcs(plan: PlanConfig, steps: StepItem[]): string {
  const activeSteps = steps.filter((s) => s.isActive).sort((a, b) => a.stepId - b.stepId);
  const [y, m, d] = plan.startDate.split('-').map(Number);
  const startDateCompact = `${y}${String(m).padStart(2, '0')}${String(d).padStart(2, '0')}`;
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Life Lines//Android CalendarContract Export//EN',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Life Lines Routine Schedule',
  ];

  for (const step of activeSteps) {
    const time = getEffectiveStepTime(step, plan);
    const [hh, mm] = time.split(':').map((n) => String(Number(n) || 0).padStart(2, '0'));
    const endMinutesTotal = Number(hh) * 60 + Number(mm) + 15;
    const endH = String(Math.floor(endMinutesTotal / 60) % 24).padStart(2, '0');
    const endM = String(endMinutesTotal % 60).padStart(2, '0');

    const desc = [
      `English: ${step.ingredientsEnglish.join(', ')}`,
      `Local: ${step.ingredientsLocal.join(', ')}`,
      step.prepNote ? `Prep: ${step.prepNote}` : '',
    ]
      .filter(Boolean)
      .join('\\n')
      .replace(/,/g, '\\,');

    lines.push(
      'BEGIN:VEVENT',
      `UID:lifelines-step-${step.stepId}-${startDateCompact}@lifelines.app`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${startDateCompact}T${hh}${mm}00`,
      `DTEND:${startDateCompact}T${endH}${endM}00`,
      `RRULE:FREQ=DAILY;COUNT=${plan.durationDays}`,
      `SUMMARY:Step ${step.stepId}: ${step.title}`,
      `DESCRIPTION:${desc}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:Time for Step ${step.stepId}: ${step.title}`,
      'TRIGGER:-PT5M',
      'END:VALARM',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
