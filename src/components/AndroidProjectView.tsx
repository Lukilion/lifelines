import React, { useMemo, useState } from 'react';
import { Check, Copy, FileCode2, Search } from 'lucide-react';
import { ANDROID_PROJECT_FILES, SYNC_CHECKLIST_STEPS } from '../data/androidProjectFiles';
import { AndroidFileLayer, ProjectStage } from '../types/routine';

const LAYER_LABELS: Record<AndroidFileLayer, string> = {
  gradle: 'Gradle & Version Catalog',
  'manifest-res': 'Manifest & SplashTheme Resources',
  'app-entry': 'Application, Activities & Receivers',
  'data-entity': 'Room Entities',
  'data-dao': 'Room DAOs',
  'data-core': 'Converters, Database, LocalDataSource & Repository Impl',
  domain: 'Domain Models & Repository Contract',
  'domain-usecase': 'Domain Use Cases (Pure Kotlin)',
  notifications: 'Notification Channels, Alarm & Work Schedulers',
  calendar: 'CalendarContract Integration & Plan Mapping',
  permissions: 'Runtime Permissions & Lifecycle Observers',
  'ui-theme': 'Material 3 Theme (Color, Type, Shape)',
  'ui-components': 'Reusable Stateless Compose Components',
  'ui-navigation': 'Typed Compose Navigation Graph',
  'ui-screens': 'Compose Screens',
  'ui-viewmodel': 'Hilt ViewModels & Sealed UI States',
  di: 'Hilt Dependency Injection Modules',
  'test-unit': 'JVM Unit Tests (Robolectric, JUnit 5 & Turbine)',
  'test-instrumented': 'Instrumented Tests (Compose UI & WorkManager)',
  'qa-config': 'Android Lint & Detekt Configuration',
  'release-build': 'Release Signing, R8 & ProGuard Rules',
  'play-store': 'Play Store Listings & Data Safety',
};

const LAYER_ORDER: AndroidFileLayer[] = [
  'gradle',
  'manifest-res',
  'app-entry',
  'data-entity',
  'data-dao',
  'data-core',
  'domain',
  'domain-usecase',
  'notifications',
  'calendar',
  'permissions',
  'ui-theme',
  'ui-components',
  'ui-navigation',
  'ui-screens',
  'ui-viewmodel',
  'di',
  'test-unit',
  'test-instrumented',
  'qa-config',
  'release-build',
  'play-store',
];

type StageFilter = 'all' | ProjectStage;

export const AndroidProjectView: React.FC = () => {
  const [stageFilter, setStageFilter] = useState<StageFilter>('stage12');
  const [selectedPath, setSelectedPath] = useState<string>('app/proguard-rules.pro');
  const [search, setSearch] = useState('');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const stageCounts = useMemo(
    () => ({
      all: ANDROID_PROJECT_FILES.length,
      stage1: ANDROID_PROJECT_FILES.filter((f) => f.stage === 'stage1').length,
      stage2: ANDROID_PROJECT_FILES.filter((f) => f.stage === 'stage2').length,
      stage3: ANDROID_PROJECT_FILES.filter((f) => f.stage === 'stage3').length,
      stage4: ANDROID_PROJECT_FILES.filter((f) => f.stage === 'stage4').length,
      stage5: ANDROID_PROJECT_FILES.filter((f) => f.stage === 'stage5').length,
      stage6: ANDROID_PROJECT_FILES.filter((f) => f.stage === 'stage6').length,
      stage7: ANDROID_PROJECT_FILES.filter((f) => f.stage === 'stage7').length,
      stage8: ANDROID_PROJECT_FILES.filter((f) => f.stage === 'stage8').length,
      stage9: ANDROID_PROJECT_FILES.filter((f) => f.stage === 'stage9').length,
      stage10: ANDROID_PROJECT_FILES.filter((f) => f.stage === 'stage10').length,
      stage11: ANDROID_PROJECT_FILES.filter((f) => f.stage === 'stage11').length,
      stage12: ANDROID_PROJECT_FILES.filter((f) => f.stage === 'stage12').length,
    }),
    []
  );

  // Live audit across domain/ purity and Hilt @Module count
  const architectureAudit = useMemo(() => {
    const domainFiles = ANDROID_PROJECT_FILES.filter((f) =>
      f.path.includes('/domain/')
    );
    const androidImportCount = domainFiles.reduce((count, file) => {
      const matches = file.content.match(/^import\s+(android|androidx|dagger)\./gm);
      return count + (matches ? matches.length : 0);
    }, 0);
    const hiltModuleCount = ANDROID_PROJECT_FILES.filter(
      (f) => f.layer === 'di' && f.content.includes('@Module')
    ).length;
    return {
      domainFileCount: domainFiles.length,
      androidImportCount,
      hiltModuleCount,
      passed: androidImportCount === 0,
    };
  }, []);

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ANDROID_PROJECT_FILES.filter((f) => {
      if (stageFilter !== 'all' && f.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.path.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q)
      );
    });
  }, [search, stageFilter]);

  const activeFile = useMemo(
    () =>
      filteredFiles.find((f) => f.path === selectedPath) ??
      ANDROID_PROJECT_FILES.find((f) => f.path === selectedPath) ??
      ANDROID_PROJECT_FILES[0],
    [selectedPath, filteredFiles]
  );

  const handleStageChange = (nextStage: StageFilter) => {
    setStageFilter(nextStage);
    const matching = ANDROID_PROJECT_FILES.filter(
      (f) => nextStage === 'all' || f.stage === nextStage
    );
    if (matching.length > 0 && !matching.some((f) => f.path === selectedPath)) {
      setSelectedPath(matching[0].path);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 2000);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
  };

  const toggleChecklist = (id: string) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const codeLines = activeFile.content.split('\n');
  const completedChecks = SYNC_CHECKLIST_STEPS.filter((s) => checkedSteps[s.id]).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Life Lines Kotlin Android Project
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            <span>Stages 1–12 Complete</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>
              <span className="font-mono tabular-nums font-medium text-slate-700">
                {architectureAudit.hiltModuleCount} Hilt modules
              </span>
            </span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>
              Domain purity:{' '}
              <span
                className={`font-mono tabular-nums font-medium ${
                  architectureAudit.passed ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {architectureAudit.androidImportCount} Android/DI imports
              </span>
            </span>
          </p>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
          role="tablist"
          aria-label="Filter files by project stage"
        >
          {(
            [
              { id: 'all', label: `All (${stageCounts.all})` },
              { id: 'stage1', label: `S1 (${stageCounts.stage1})` },
              { id: 'stage2', label: `S2 (${stageCounts.stage2})` },
              { id: 'stage3', label: `S3 (${stageCounts.stage3})` },
              { id: 'stage4', label: `S4 (${stageCounts.stage4})` },
              { id: 'stage5', label: `S5 (${stageCounts.stage5})` },
              { id: 'stage6', label: `S6 (${stageCounts.stage6})` },
              { id: 'stage7', label: `S7 (${stageCounts.stage7})` },
              { id: 'stage8', label: `S8 (${stageCounts.stage8})` },
              { id: 'stage9', label: `S9 (${stageCounts.stage9})` },
              { id: 'stage10', label: `S10 (${stageCounts.stage10})` },
              { id: 'stage11', label: `S11 (${stageCounts.stage11})` },
              { id: 'stage12', label: `Stage 12: Release (${stageCounts.stage12})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={stageFilter === tab.id}
              onClick={() => handleStageChange(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                stageFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Two-pane file tree & code viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border border-slate-200 rounded-lg overflow-hidden bg-white min-h-[560px]">
        {/* Left pane: file tree */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 flex flex-col">
          <div className="p-3 border-b border-slate-200 bg-white">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter Kotlin / Gradle / XML files..."
                className="w-full h-8 pl-8 pr-2.5 rounded-md border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[540px] p-2 space-y-4">
            {LAYER_ORDER.map((layer) => {
              const filesInLayer = filteredFiles.filter((f) => f.layer === layer);
              if (filesInLayer.length === 0) return null;
              return (
                <div key={layer}>
                  <p className="px-2.5 pb-1 text-[11px] font-semibold text-slate-500">
                    {LAYER_LABELS[layer]}
                  </p>
                  <div className="space-y-0.5">
                    {filesInLayer.map((file) => {
                      const isSelected = file.path === activeFile.path;
                      return (
                        <button
                          key={file.path}
                          type="button"
                          onClick={() => setSelectedPath(file.path)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs flex items-center gap-2 transition-colors ${
                            isSelected
                              ? 'bg-emerald-50 text-emerald-900 font-medium'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <FileCode2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isSelected ? 'text-emerald-700' : 'text-slate-400'
                            }`}
                          />
                          <span className="truncate font-mono">{file.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right pane: source code */}
        <div className="lg:col-span-8 flex flex-col min-w-0">
          <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white">
            <div className="min-w-0">
              <p className="text-xs font-mono text-slate-900 font-medium truncate">
                {activeFile.path}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 truncate">{activeFile.summary}</p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedPath === activeFile.path ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  Copy File
                </>
              )}
            </button>
          </div>

          <div className="flex-1 overflow-auto max-h-[520px] bg-slate-950 text-slate-100 p-4">
            <table className="w-full border-collapse font-mono text-xs leading-relaxed">
              <tbody>
                {codeLines.map((line, index) => (
                  <tr key={index}>
                    <td className="pr-4 text-right select-none text-slate-600 tabular-nums align-top w-10">
                      {index + 1}
                    </td>
                    <td className="whitespace-pre text-slate-100">{line || ' '}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Interactive Android Studio Sync & Build Checklist */}
      <section className="border border-slate-200 rounded-lg bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Android Studio Sync &amp; Verification Checklist
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Follow these steps after downloading the project ZIP to verify Gradle sync and Room KSP compilation.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
            {completedChecks}/{SYNC_CHECKLIST_STEPS.length} checked
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {SYNC_CHECKLIST_STEPS.map((step, index) => {
            const done = Boolean(checkedSteps[step.id]);
            return (
              <div
                key={step.id}
                className="px-5 py-3.5 flex items-start gap-3.5 hover:bg-slate-50/70 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleChecklist(step.id)}
                  aria-label={`Mark ${step.title} complete`}
                  className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                    done
                      ? 'bg-emerald-700 border-emerald-700 text-white'
                      : 'bg-white border-slate-300 text-transparent hover:border-emerald-600'
                  }`}
                >
                  <Check className="w-3 h-3 stroke-[2.5]" />
                </button>
                <div className="min-w-0">
                  <p
                    className={`text-sm font-medium ${
                      done ? 'text-slate-500 line-through' : 'text-slate-900'
                    }`}
                  >
                    0{index + 1}. {step.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">{step.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
