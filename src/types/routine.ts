export type PlanDuration = 45 | 50;

export interface PlanConfig {
  id: number;
  startDate: string; // YYYY-MM-DD (stored as Date / Long epoch ms in Room)
  durationDays: PlanDuration;
  isActive: boolean;
  stepTimeOverrides: Record<number, string> | null; // serialized to String? JSON in Room
}

export interface StepItem {
  stepId: number; // 1..9
  title: string;
  time: string; // "HH:mm"
  ingredientsEnglish: string[];
  ingredientsLocal: string[];
  prepNote: string | null;
  isActive: boolean;
}

export interface StepCompletion {
  dayNumber: number;
  stepId: number;
  completed: boolean;
  completedAt: string; // ISO timestamp (Date in Room)
}

export interface SymptomLog {
  id: number; // @PrimaryKey(autoGenerate = true)
  dayNumber: number;
  painScore: number; // 1..10
  notes: string | null;
  recordedAt: string; // ISO timestamp (Date in Room)
}

export interface DayHistorySummary {
  dayNumber: number;
  completions: StepCompletion[];
  completedCount: number;
  totalStepsCount: number;
  symptomLog: SymptomLog | null;
}

export interface RoutineDatabaseState {
  planConfigs: PlanConfig[];
  steps: StepItem[];
  completions: StepCompletion[];
  symptoms: SymptomLog[];
}

export type ProjectStage =
  | 'stage1'
  | 'stage2'
  | 'stage3'
  | 'stage4'
  | 'stage5'
  | 'stage6'
  | 'stage7'
  | 'stage8'
  | 'stage9'
  | 'stage10'
  | 'stage11'
  | 'stage12';

export type AndroidFileLayer =
  | 'gradle'
  | 'manifest-res'
  | 'app-entry'
  | 'data-entity'
  | 'data-dao'
  | 'data-core'
  | 'domain'
  | 'domain-usecase'
  | 'notifications'
  | 'calendar'
  | 'permissions'
  | 'ui-theme'
  | 'ui-components'
  | 'ui-navigation'
  | 'ui-screens'
  | 'ui-viewmodel'
  | 'di'
  | 'test-unit'
  | 'test-instrumented'
  | 'qa-config'
  | 'release-build'
  | 'play-store';

export interface AndroidProjectFile {
  path: string;
  name: string;
  stage: ProjectStage;
  layer: AndroidFileLayer;
  language: 'kotlin' | 'toml' | 'xml' | 'properties' | 'markdown' | 'yaml';
  summary: string;
  content: string;
}
