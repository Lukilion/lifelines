import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlarmClock,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Database,
  LayoutDashboard,
  ListChecks,
  Search,
  Settings,
} from 'lucide-react';
import { DayHistorySummary, PlanDuration, StepItem } from '../types/routine';

export type DesktopRoute =
  | 'dashboard'
  | 'today'
  | 'plan'
  | 'logs'
  | 'alarms'
  | 'missed'
  | 'calendar'
  | 'analytics'
  | 'journal'
  | 'backup'
  | 'settings'
  | 'help';

export interface SidebarCycleInfo {
  durationDays: PlanDuration;
  currentDay: number;
}

interface SidebarProps {
  activeRoute: DesktopRoute;
  onNavigate: (route: DesktopRoute) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  missedCount: number;
  cycleInfo: SidebarCycleInfo;
  steps: StepItem[];
  summaries: DayHistorySummary[];
  onSelectDay: (day: number) => void;
  onSelectStep: (stepId: number) => void;
}

const ROUTINE_ROUTES: { id: DesktopRoute; label: string; icon: React.ElementType }[] = [
  { id: 'today', label: "Today's 9 Steps", icon: ListChecks },
  { id: 'plan', label: '45/50-Day Plan', icon: CalendarDays },
  { id: 'logs', label: 'Daily Logs', icon: Activity },
  { id: 'alarms', label: 'Alarms & Reminders', icon: AlarmClock },
  { id: 'missed', label: 'Missed & Overdue', icon: AlarmClock },
  { id: 'calendar', label: 'Calendar Sync', icon: CalendarDays },
];

const OTHER_GROUPS: {
  id: 'analytics' | 'journal' | 'backup' | 'settings' | 'help';
  label: string;
  childLabel: string;
  icon: React.ElementType;
}[] = [
  { id: 'analytics', label: 'Analytics', childLabel: 'Overview', icon: Activity },
  { id: 'journal', label: 'Journal & Notes', childLabel: 'Reflections', icon: BookOpen },
  { id: 'backup', label: 'Backup & Data', childLabel: 'Local backups', icon: Database },
  { id: 'settings', label: 'Settings', childLabel: 'Preferences', icon: Settings },
  { id: 'help', label: 'Help', childLabel: 'Quick guide', icon: CircleHelp },
];

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  searchQuery,
  onSearchQueryChange,
  missedCount,
  cycleInfo,
  steps,
  summaries,
  onSelectDay,
  onSelectStep,
}) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    routine: true,
    analytics: false,
    journal: false,
    backup: false,
    settings: false,
    help: false,
  });
  const query = searchQuery.trim().toLocaleLowerCase();

  useEffect(() => {
    const handleSlashShortcut = (event: KeyboardEvent) => {
      if (
        event.key !== '/' ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        isEditableTarget(event.target)
      ) {
        return;
      }
      event.preventDefault();
      searchRef.current?.focus();
    };

    window.addEventListener('keydown', handleSlashShortcut);
    return () => window.removeEventListener('keydown', handleSlashShortcut);
  }, []);

  const matchingPages = useMemo(() => {
    if (!query) return [];
    return [
      { id: 'dashboard' as const, label: 'Dashboard', description: 'Today at a glance' },
      ...ROUTINE_ROUTES.map((route) => ({
        id: route.id,
        label: route.label,
        description: 'Routine',
      })),
      ...OTHER_GROUPS.map((route) => ({
        id: route.id,
        label: route.label,
        description: 'Workspace',
      })),
    ]
      .filter((item) => item.label.toLocaleLowerCase().includes(query))
      .slice(0, 4);
  }, [query]);

  const matchingSteps = useMemo(() => {
    if (!query) return [];
    return steps
      .filter(
        (step) =>
          step.title.toLocaleLowerCase().includes(query) ||
          step.ingredientsEnglish.some((ingredient) =>
            ingredient.toLocaleLowerCase().includes(query)
          ) ||
          step.ingredientsLocal.some((ingredient) =>
            ingredient.toLocaleLowerCase().includes(query)
          )
      )
      .slice(0, 4);
  }, [query, steps]);

  const matchingLogs = useMemo(() => {
    if (!query) return [];
    return summaries
      .filter((day) => {
        const note = day.symptomLog?.notes?.toLocaleLowerCase() ?? '';
        return (
          `day ${day.dayNumber}`.includes(query) ||
          note.includes(query) ||
          String(day.symptomLog?.painScore ?? '').includes(query)
        );
      })
      .slice(0, 4);
  }, [query, summaries]);

  const matchingDayNumber = useMemo(() => {
    if (!query) return null;
    const match = query.match(/^(?:day\s*)?(\d+)$/);
    if (!match) return null;
    const day = Number(match[1]);
    return day >= 1 && day <= cycleInfo.durationDays ? day : null;
  }, [cycleInfo.durationDays, query]);

  const navigate = (route: DesktopRoute) => {
    const group =
      route === 'today' ||
      route === 'plan' ||
      route === 'logs' ||
      route === 'alarms' ||
      route === 'missed' ||
      route === 'calendar'
        ? 'routine'
        : route;
    if (route !== 'dashboard') {
      setExpandedGroups((current) => ({ ...current, [group]: true }));
    }
    onNavigate(route);
  };

  const toggleGroup = (group: string) => {
    setExpandedGroups((current) => ({ ...current, [group]: !current[group] }));
  };

  const renderRouteButton = (
    route: DesktopRoute,
    label: string,
    Icon: React.ElementType,
    badge?: number
  ) => {
    const active = activeRoute === route;
    return (
      <button
        key={route}
        type="button"
        onClick={() => navigate(route)}
        aria-current={active ? 'page' : undefined}
        className={`group flex min-h-10 w-full items-center gap-3 rounded-xl px-3 py-2 text-start text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/60 ${
          active
            ? 'bg-[#FBF4FF] text-[#7223A0] shadow-[inset_3px_0_0_#C34AFD] dark:bg-[#2B1737] dark:text-[#E5B8F6]'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
        }`}
      >
        <Icon
          className={`h-4 w-4 shrink-0 ${
            active
              ? 'text-[#A52ED1]'
              : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'
          }`}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {badge !== undefined && badge > 0 && (
          <span className="rounded-full bg-[#FCE9FA] px-2 py-0.5 text-[10px] font-bold tabular-nums text-[#A6289F]">
            {badge}
          </span>
        )}
      </button>
    );
  };

  const renderAccordion = (
    group: string,
    label: string,
    Icon: React.ElementType,
    children: React.ReactNode
  ) => {
    const expanded = Boolean(expandedGroups[group]);
    const contentId = `sidebar-group-${group}`;
    return (
      <section key={group}>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={() => toggleGroup(group)}
          className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 py-2 text-start text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/60 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{label}</span>
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
          )}
        </button>
        <div
          id={contentId}
          aria-hidden={!expanded}
          inert={!expanded}
          className={`grid transition-[grid-template-rows] duration-200 ease-out ${
            expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          }`}
        >
          <div className="overflow-hidden">
            <div className="ms-5 mt-1 space-y-1 border-s border-slate-100 ps-2 dark:border-slate-700">
              {children}
            </div>
          </div>
        </div>
      </section>
    );
  };

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-e border-slate-200 bg-white dark:border-slate-700 dark:bg-[#0D1C2C]">
      <div className="shrink-0 border-b border-slate-100 px-5 pb-4 pt-5 dark:border-slate-700">
        <div className="flex items-center gap-3">
          <img
            src="./lifelines-icon.png"
            alt=""
            className="h-10 w-10 rounded-xl border border-purple-100 bg-white object-contain p-0.5"
          />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Life Lines
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              {cycleInfo.durationDays}-Day Routine
            </p>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <div className="relative mb-5">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            ref={searchRef}
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Search steps, days, logs..."
            aria-label="Search routine steps, days, logs, and views"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 ps-9 pe-10 text-xs text-slate-800 outline-none transition focus:border-[#C34AFD]/60 focus:bg-white focus:ring-2 focus:ring-[#C34AFD]/15 dark:border-slate-700 dark:bg-[#112235] dark:text-slate-100 dark:focus:bg-[#0D1C2C]"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchQueryChange('')}
              aria-label="Clear search"
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-white hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/60"
            >
              <span aria-hidden="true">×</span>
            </button>
          ) : (
            <kbd             className="absolute end-2 top-1/2 -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400 dark:border-slate-700 dark:bg-[#16293C]">
              /
            </kbd>
          )}
        </div>

        {query && (
          <div className="mb-4 space-y-1" aria-live="polite">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              Quick results
            </p>
            {matchingDayNumber !== null && (
              <button
                type="button"
                onClick={() => {
                  onSelectDay(matchingDayNumber);
                  onSearchQueryChange('');
                  navigate('today');
                }}
                className="w-full rounded-lg px-3 py-2 text-start text-xs text-slate-700 hover:bg-purple-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/60 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Day {matchingDayNumber}
                <span className="ms-2 text-slate-400">Go to routine</span>
              </button>
            )}
            {matchingPages.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className="w-full rounded-lg px-3 py-2 text-start text-xs text-slate-700 hover:bg-purple-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/60 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {item.label}
                <span className="ms-2 text-slate-400">{item.description}</span>
              </button>
            ))}
            {matchingSteps.map((step) => (
              <button
                key={`step-${step.stepId}`}
                type="button"
                onClick={() => {
                  navigate('today');
                  onSelectStep(step.stepId);
                }}
                className="w-full rounded-lg px-3 py-2 text-start text-xs text-slate-700 hover:bg-purple-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/60 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Step {step.stepId}: {step.title}
              </button>
            ))}
            {matchingLogs.map((day) => (
              <button
                key={`log-${day.dayNumber}`}
                type="button"
                onClick={() => {
                  onSelectDay(day.dayNumber);
                  navigate('logs');
                }}
                className="w-full truncate rounded-lg px-3 py-2 text-start text-xs text-slate-700 hover:bg-purple-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C34AFD]/60 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Day {day.dayNumber} log
                {day.symptomLog?.notes && (
                  <span className="ms-2 text-slate-400">{day.symptomLog.notes}</span>
                )}
              </button>
            ))}
            {matchingDayNumber === null &&
              matchingPages.length === 0 &&
              matchingSteps.length === 0 &&
              matchingLogs.length === 0 && (
                <p className="px-3 py-2 text-xs text-slate-400">No matches found.</p>
              )}
          </div>
        )}

        <nav aria-label="Desktop navigation" className="space-y-1">
          {renderRouteButton('dashboard', 'Dashboard', LayoutDashboard)}

          <div className="pt-3">
            {renderAccordion(
              'routine',
              'Routine',
              ListChecks,
              ROUTINE_ROUTES.map((item) =>
                renderRouteButton(
                  item.id,
                  item.id === 'plan'
                    ? `${cycleInfo.durationDays}-Day Plan`
                    : item.label,
                  item.icon,
                  item.id === 'missed' ? missedCount : undefined
                )
              )
            )}
          </div>

          <div className="space-y-1 pt-3">
            {            OTHER_GROUPS.map((group) =>
              renderAccordion(
                group.id,
                group.label,
                group.icon,
                renderRouteButton(group.id, group.childLabel, group.icon)
              )
            )}
          </div>
        </nav>
      </div>

      <div className="shrink-0 border-t border-slate-100 p-4 dark:border-slate-700">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-3 dark:bg-[#112235]">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#C34AFD] via-[#D860FD] to-[#FF82F3] text-xs font-bold text-white shadow-sm">
            LL
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">Life Lines User</p>
            <p className="mt-0.5 truncate text-[10px] text-slate-500 dark:text-slate-400">
              Day {cycleInfo.currentDay} of {cycleInfo.durationDays} · Offline Mode
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
