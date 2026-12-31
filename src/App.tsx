/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  PlanConfig,
  RoutineDatabaseState,
  SymptomLog,
} from './types/routine';
import {
  buildDayHistorySummaries,
  calculateCurrentDayNumber,
  getActivePlan,
  loadDatabaseState,
  saveDatabaseState,
} from './data/routineStore';
import { createInitialDatabaseState } from './data/seedData';
import { AppLanguage, AppTheme } from './data/i18n';
import { LifeLinesApp } from './components/LifeLinesApp';

const PREFS_STORAGE_KEY = 'lifelines_ui_prefs_v1';

interface UiPrefs {
  language: AppLanguage;
  theme: AppTheme;
}

function loadUiPrefs(): UiPrefs {
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UiPrefs>;
      return {
        language: parsed.language === 'ur' ? 'ur' : 'en',
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { language: 'en', theme: 'light' };
}

function isNativeCapacitorRuntime(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export default function App() {
  const isNativeMobile = useMemo(() => isNativeCapacitorRuntime(), []);
  const [prefs, setPrefs] = useState<UiPrefs>(() => loadUiPrefs());
  const [dbState, setDbState] = useState<RoutineDatabaseState>(() => loadDatabaseState());

  const activePlan = useMemo(() => getActivePlan(dbState), [dbState]);
  const [selectedDay, setSelectedDay] = useState<number>(() =>
    calculateCurrentDayNumber(getActivePlan(loadDatabaseState()))
  );

  // Persist database state
  useEffect(() => {
    saveDatabaseState(dbState);
  }, [dbState]);

  // Persist and apply theme + Urdu RTL / Nastaleeq attributes globally
  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage write errors
    }

    const root = document.documentElement;
    root.classList.toggle('dark', prefs.theme === 'dark');
    root.lang = prefs.language;
    root.dir = prefs.language === 'ur' ? 'rtl' : 'ltr';

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', prefs.theme === 'dark' ? '#081524' : '#0082C8');
    }
  }, [prefs]);

  useEffect(() => {
    if (selectedDay > activePlan.durationDays) {
      setSelectedDay(activePlan.durationDays);
    }
  }, [activePlan.durationDays, selectedDay]);

  const dayHistorySummaries = useMemo(
    () => buildDayHistorySummaries(dbState),
    [dbState]
  );

  const selectedDaySymptom = useMemo(
    () => dbState.symptoms.find((s) => s.dayNumber === selectedDay) ?? null,
    [dbState.symptoms, selectedDay]
  );

  const handleToggleCompletion = (
    dayNumber: number,
    stepId: number,
    completed: boolean
  ) => {
    setDbState((prev) => {
      const idx = prev.completions.findIndex(
        (c) => c.dayNumber === dayNumber && c.stepId === stepId
      );
      const updatedRecord = {
        dayNumber,
        stepId,
        completed,
        completedAt: new Date().toISOString(),
      };
      const nextCompletions = [...prev.completions];
      if (idx >= 0) {
        nextCompletions[idx] = updatedRecord;
      } else {
        nextCompletions.push(updatedRecord);
      }
      return { ...prev, completions: nextCompletions };
    });
  };

  const handleSaveSymptom = (input: {
    dayNumber: number;
    painScore: number;
    notes: string | null;
  }) => {
    setDbState((prev) => {
      const idx = prev.symptoms.findIndex((s) => s.dayNumber === input.dayNumber);
      const nextSymptoms = [...prev.symptoms];
      const nextId =
        idx >= 0
          ? prev.symptoms[idx].id
          : prev.symptoms.reduce((max, s) => Math.max(max, s.id), 0) + 1;
      const record: SymptomLog = {
        id: nextId,
        dayNumber: input.dayNumber,
        painScore: input.painScore,
        notes: input.notes,
        recordedAt: new Date().toISOString(),
      };
      if (idx >= 0) {
        nextSymptoms[idx] = record;
      } else {
        nextSymptoms.push(record);
      }
      return { ...prev, symptoms: nextSymptoms };
    });
  };

  const handleUpdatePlan = (updatedPlan: PlanConfig) => {
    setDbState((prev) => ({
      ...prev,
      planConfigs: prev.planConfigs.map((p) =>
        p.id === updatedPlan.id ? updatedPlan : p
      ),
    }));
  };

  const handleResetData = () => {
    const fresh = createInitialDatabaseState();
    setDbState(fresh);
    setSelectedDay(calculateCurrentDayNumber(getActivePlan(fresh)));
  };

  const handleImportData = (importedState: RoutineDatabaseState) => {
    setDbState(importedState);
    setSelectedDay(calculateCurrentDayNumber(getActivePlan(importedState)));
  };

  return (
    <LifeLinesApp
      isNativeMobile={isNativeMobile}
      language={prefs.language}
      theme={prefs.theme}
      dbState={dbState}
      plan={activePlan}
      selectedDay={selectedDay}
      steps={dbState.steps}
      completions={dbState.completions}
      symptomLog={selectedDaySymptom}
      summaries={dayHistorySummaries}
      onToggleLanguage={() =>
        setPrefs((p) => ({ ...p, language: p.language === 'en' ? 'ur' : 'en' }))
      }
      onToggleTheme={() =>
        setPrefs((p) => ({ ...p, theme: p.theme === 'light' ? 'dark' : 'light' }))
      }
      onSelectDay={setSelectedDay}
      onToggleCompletion={handleToggleCompletion}
      onSaveSymptom={handleSaveSymptom}
      onUpdatePlan={handleUpdatePlan}
      onResetData={handleResetData}
      onImportData={handleImportData}
    />
  );
}
