import {
  DayHistorySummary,
  PlanConfig,
  RoutineDatabaseState,
  StepCompletion,
  StepItem,
  SymptomLog,
} from '../types/routine';
import { createSeedDatabaseState } from './seedData';

const STORAGE_KEY = 'careplan_room_store_v2';

export function loadDatabaseState(): RoutineDatabaseState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDatabaseState();
      saveDatabaseState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as RoutineDatabaseState;
    if (
      !parsed ||
      !Array.isArray(parsed.planConfigs) ||
      !Array.isArray(parsed.steps) ||
      !Array.isArray(parsed.completions) ||
      !Array.isArray(parsed.symptoms)
    ) {
      const seed = createSeedDatabaseState();
      saveDatabaseState(seed);
      return seed;
    }
    return parsed;
  } catch {
    return createSeedDatabaseState();
  }
}

export function saveDatabaseState(state: RoutineDatabaseState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in restricted preview environments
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
