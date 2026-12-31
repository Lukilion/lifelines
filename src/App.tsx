/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  CalendarCheck,
  Code2,
  Database,
  Download,
  History,
  Menu,
  SlidersHorizontal,
  Smartphone,
  TabletSmartphone,
  X,
} from 'lucide-react';
import {
  PlanConfig,
  RoutineDatabaseState,
  StepItem,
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
import { downloadAndroidProjectZip } from './data/androidProjectFiles';
import { TodayView } from './components/TodayView';
import { PlanConfigView } from './components/PlanConfigView';
import { HistoryView } from './components/HistoryView';
import { AndroidProjectView } from './components/AndroidProjectView';
import { RoomInspectorView } from './components/RoomInspectorView';
import { NeomorphicPreviewView } from './components/NeomorphicPreviewView';
import { MobileAppShell } from './components/MobileAppShell';

type NavSection = 'today' | 'plan' | 'history' | 'neomorphic' | 'android' | 'room';

const SECTION_META: Record<NavSection, { group: string; title: string }> = {
  today: { group: 'Life Lines', title: 'Today' },
  plan: { group: 'Life Lines', title: 'Plan & Steps' },
  history: { group: 'Life Lines', title: 'Day History' },
  neomorphic: { group: 'Android MVVM', title: 'Neomorphic UI' },
  android: { group: 'Android MVVM', title: 'Kotlin Source' },
  room: { group: 'Android MVVM', title: 'Room Inspector' },
};

function isNativeCapacitorRuntime(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export default function App() {
  const isNative = useMemo(() => isNativeCapacitorRuntime(), []);
  const [mobileAppPreview, setMobileAppPreview] = useState<boolean>(() => {
    if (isNativeCapacitorRuntime()) return true;
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('app') === 'mobile';
    }
    return false;
  });
  const [dbState, setDbState] = useState<RoutineDatabaseState>(() => loadDatabaseState());
  const [activeSection, setActiveSection] = useState<NavSection>('today');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const activePlan = useMemo(() => getActivePlan(dbState), [dbState]);
  const todayDayNumber = useMemo(
    () => calculateCurrentDayNumber(activePlan),
    [activePlan]
  );
  const [selectedDay, setSelectedDay] = useState<number>(() =>
    calculateCurrentDayNumber(getActivePlan(loadDatabaseState()))
  );

  useEffect(() => {
    saveDatabaseState(dbState);
  }, [dbState]);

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

  const handleDeleteSymptom = (dayNumber: number) => {
    setDbState((prev) => ({
      ...prev,
      symptoms: prev.symptoms.filter((s) => s.dayNumber !== dayNumber),
    }));
  };

  const handleUpdatePlan = (updatedPlan: PlanConfig) => {
    setDbState((prev) => ({
      ...prev,
      planConfigs: prev.planConfigs.map((p) =>
        p.id === updatedPlan.id ? updatedPlan : p
      ),
    }));
  };

  const handleUpdateStep = (updatedStep: StepItem) => {
    setDbState((prev) => ({
      ...prev,
      steps: prev.steps.map((s) =>
        s.stepId === updatedStep.stepId ? updatedStep : s
      ),
    }));
  };

  const handleResetData = () => {
    const fresh = createInitialDatabaseState();
    setDbState(fresh);
    setSelectedDay(calculateCurrentDayNumber(getActivePlan(fresh)));
  };

  const handleDownloadProject = async () => {
    if (downloadingZip) return;
    setDownloadingZip(true);
    try {
      await downloadAndroidProjectZip();
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleInspectDay = (dayNumber: number) => {
    setSelectedDay(dayNumber);
    setActiveSection('today');
  };

  const navGroups: {
    label: string;
    items: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[];
  }[] = [
    {
      label: 'Life Lines',
      items: [
        { id: 'today', label: 'Today', icon: CalendarCheck },
        { id: 'plan', label: 'Plan & Steps', icon: SlidersHorizontal },
        { id: 'history', label: 'Day History', icon: History },
      ],
    },
    {
      label: 'Mobile & Android Build',
      items: [
        { id: 'neomorphic', label: 'Neomorphic UI', icon: Smartphone },
        { id: 'android', label: 'Kotlin Source', icon: Code2 },
        { id: 'room', label: 'Room Inspector', icon: Database },
      ],
    },
  ];

  const renderSidebarNav = () => (
    <div className="flex flex-col h-full">
      <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => {
            setActiveSection('neomorphic');
            setMobileMenuOpen(false);
          }}
          className="text-base font-bold tracking-tight text-[#0D3559] whitespace-nowrap"
        >
          Life Lines
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-6 overflow-y-auto" aria-label="Primary navigation">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-xs font-medium text-slate-400">{group.label}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-sky-50 text-[#0D3559] font-semibold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#0082C8]' : 'text-slate-400'
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="pt-2 border-t border-slate-200/80">
          <button
            type="button"
            onClick={() => {
              setMobileAppPreview(true);
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-md font-medium text-[#0074B8] hover:bg-sky-50 transition-colors whitespace-nowrap"
          >
            <TabletSmartphone className="w-4 h-4 shrink-0 text-[#0082C8]" />
            <span>Capacitor App Mode</span>
          </button>
        </div>
      </nav>

      <div className="px-5 py-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
        <p className="font-mono text-slate-700 truncate">com.lifelines.app</p>
        <p className="font-mono tabular-nums text-slate-400">
          Capacitor · Android SDK 24–36
        </p>
      </div>
    </div>
  );

  if (mobileAppPreview) {
    return (
      <MobileAppShell
        plan={activePlan}
        selectedDay={selectedDay}
        steps={dbState.steps}
        completions={dbState.completions}
        symptomLog={selectedDaySymptom}
        summaries={dayHistorySummaries}
        onSelectDay={setSelectedDay}
        onToggleCompletion={handleToggleCompletion}
        onSaveSymptom={handleSaveSymptom}
        onUpdatePlan={handleUpdatePlan}
        onExitMobilePreview={isNative ? undefined : () => setMobileAppPreview(false)}
      />
    );
  }

  const currentMeta = SECTION_META[activeSection];

  return (
    <div className="min-h-screen bg-white text-slate-900 flex">
      {/* Desktop fixed left sidebar (248px) */}
      <aside className="hidden lg:block w-[248px] shrink-0 border-r border-slate-200 bg-slate-50/70 sticky top-0 h-screen">
        {renderSidebarNav()}
      </aside>

      {/* Mobile slide-over navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/30"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full border-r border-slate-200 shadow-lg z-10">
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main workspace viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar: Breadcrumb on left, 1 primary CTA on right */}
        <header className="h-14 sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 -ml-1.5 text-slate-600 hover:text-slate-900"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
                {currentMeta.group}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {currentMeta.title}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadProject}
            disabled={downloadingZip}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#0082C8] rounded-md hover:bg-[#006BA6] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{downloadingZip ? 'Packaging...' : 'Download Android ZIP'}</span>
          </button>
        </header>

        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeSection === 'today' && (
            <TodayView
              plan={activePlan}
              selectedDay={selectedDay}
              todayDayNumber={todayDayNumber}
              steps={dbState.steps}
              completions={dbState.completions}
              symptomLog={selectedDaySymptom}
              onSelectDay={setSelectedDay}
              onToggleCompletion={handleToggleCompletion}
              onSaveSymptom={handleSaveSymptom}
              onDeleteSymptom={handleDeleteSymptom}
            />
          )}

          {activeSection === 'plan' && (
            <PlanConfigView
              plan={activePlan}
              steps={dbState.steps}
              onUpdatePlan={handleUpdatePlan}
              onUpdateStep={handleUpdateStep}
            />
          )}

          {activeSection === 'history' && (
            <HistoryView
              plan={activePlan}
              summaries={dayHistorySummaries}
              onInspectDay={handleInspectDay}
            />
          )}

          {activeSection === 'neomorphic' && (
            <NeomorphicPreviewView
              plan={activePlan}
              selectedDay={selectedDay}
              steps={dbState.steps}
              completions={dbState.completions}
              symptomLog={selectedDaySymptom}
              summaries={dayHistorySummaries}
              onSelectDay={setSelectedDay}
              onToggleCompletion={handleToggleCompletion}
              onSaveSymptom={handleSaveSymptom}
              onUpdatePlan={handleUpdatePlan}
              onOpenStage12Source={() => setActiveSection('android')}
            />
          )}

          {activeSection === 'android' && <AndroidProjectView />}

          {activeSection === 'room' && (
            <RoomInspectorView
              dbState={dbState}
              onResetData={handleResetData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
