import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { RoutineDatabaseState } from '../types/routine';

interface RoomInspectorViewProps {
  dbState: RoutineDatabaseState;
  onResetSeed: () => void;
}

type TableName = 'plan_config' | 'steps' | 'completions' | 'symptoms';

function toEpochMs(dateStr: string | null): string {
  if (!dateStr) return 'NULL';
  const parsed = dateStr.includes('T') ? new Date(dateStr) : new Date(`${dateStr}T00:00:00`);
  const ts = parsed.getTime();
  return Number.isNaN(ts) ? 'NULL' : String(ts);
}

export const RoomInspectorView: React.FC<RoomInspectorViewProps> = ({
  dbState,
  onResetSeed,
}) => {
  const [table, setTable] = useState<TableName>('plan_config');
  const [confirmReset, setConfirmReset] = useState(false);

  const tables: { id: TableName; label: string; count: number; pk: string }[] = [
    { id: 'plan_config', label: 'plan_config', count: dbState.planConfigs.length, pk: 'id (autoGenerate)' },
    { id: 'steps', label: 'steps', count: dbState.steps.length, pk: 'stepId (1..9)' },
    {
      id: 'completions',
      label: 'completions',
      count: dbState.completions.length,
      pk: '(dayNumber, stepId)',
    },
    { id: 'symptoms', label: 'symptoms', count: dbState.symptoms.length, pk: 'id (autoGenerate)' },
  ];

  const activeMeta = tables.find((t) => t.id === table) ?? tables[0];

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    onResetSeed();
    setConfirmReset(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Room Database Inspector
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live SQLite-aligned serialization of{' '}
            <span className="font-mono text-slate-700">careplan.db</span> using{' '}
            <span className="font-mono text-slate-700">DateConverter</span> and{' '}
            <span className="font-mono text-slate-700">StringListConverter</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
            confirmReset
              ? 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {confirmReset ? 'Click Again to Reset Data' : 'Reset Sample Data'}
        </button>
      </div>

      {/* Table selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {tables.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTable(t.id)}
              className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                table === t.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-500 font-mono">
          Primary Key: <span className="text-slate-900">{activeMeta.pk}</span>
        </div>
      </div>

      {/* Table view */}
      <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
        <div className="overflow-x-auto">
          {table === 'plan_config' && (
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <th className="py-2.5 px-4">id</th>
                  <th className="py-2.5 px-4">startDate (Long ms)</th>
                  <th className="py-2.5 px-4">durationDays</th>
                  <th className="py-2.5 px-4">isActive</th>
                  <th className="py-2.5 px-4">stepTimeOverrides (String?)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {dbState.planConfigs.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 tabular-nums">{row.id}</td>
                    <td className="py-3 px-4 tabular-nums">
                      {toEpochMs(row.startDate)}{' '}
                      <span className="text-slate-400">({row.startDate})</span>
                    </td>
                    <td className="py-3 px-4 tabular-nums">{row.durationDays}</td>
                    <td className="py-3 px-4">{row.isActive ? '1 (true)' : '0 (false)'}</td>
                    <td className="py-3 px-4 text-emerald-800">
                      {row.stepTimeOverrides && Object.keys(row.stepTimeOverrides).length > 0
                        ? JSON.stringify(row.stepTimeOverrides)
                        : 'NULL'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {table === 'steps' && (
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <th className="py-2.5 px-4">stepId</th>
                  <th className="py-2.5 px-4">time</th>
                  <th className="py-2.5 px-4">title</th>
                  <th className="py-2.5 px-4">ingredientsEnglish (JSON)</th>
                  <th className="py-2.5 px-4">isActive</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {[...dbState.steps]
                  .sort((a, b) => a.stepId - b.stepId)
                  .map((row) => (
                    <tr key={row.stepId} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 tabular-nums">{row.stepId}</td>
                      <td className="py-3 px-4 tabular-nums">{row.time}</td>
                      <td className="py-3 px-4 font-sans text-slate-900">{row.title}</td>
                      <td className="py-3 px-4 max-w-md truncate text-slate-600">
                        {JSON.stringify(row.ingredientsEnglish)}
                      </td>
                      <td className="py-3 px-4">{row.isActive ? '1' : '0'}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}

          {table === 'completions' && (
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <th className="py-2.5 px-4">dayNumber</th>
                  <th className="py-2.5 px-4">stepId</th>
                  <th className="py-2.5 px-4">completed</th>
                  <th className="py-2.5 px-4">completedAt (Long ms)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {[...dbState.completions]
                  .sort((a, b) => b.dayNumber - a.dayNumber || a.stepId - b.stepId)
                  .map((row) => (
                    <tr
                      key={`${row.dayNumber}-${row.stepId}`}
                      className="hover:bg-slate-50/70"
                    >
                      <td className="py-3 px-4 tabular-nums">{row.dayNumber}</td>
                      <td className="py-3 px-4 tabular-nums">{row.stepId}</td>
                      <td className="py-3 px-4">
                        {row.completed ? '1 (true)' : '0 (false)'}
                      </td>
                      <td className="py-3 px-4 tabular-nums text-slate-600">
                        {toEpochMs(row.completedAt)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}

          {table === 'symptoms' && (
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <th className="py-2.5 px-4">id</th>
                  <th className="py-2.5 px-4">dayNumber</th>
                  <th className="py-2.5 px-4">painScore</th>
                  <th className="py-2.5 px-4">notes (String?)</th>
                  <th className="py-2.5 px-4">recordedAt (Long ms)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {[...dbState.symptoms]
                  .sort((a, b) => b.dayNumber - a.dayNumber || b.id - a.id)
                  .map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 tabular-nums">{row.id}</td>
                      <td className="py-3 px-4 tabular-nums">{row.dayNumber}</td>
                      <td className="py-3 px-4 tabular-nums">{row.painScore}</td>
                      <td className="py-3 px-4 font-sans text-slate-700">
                        {row.notes ?? <span className="font-mono text-slate-400">NULL</span>}
                      </td>
                      <td className="py-3 px-4 tabular-nums text-slate-600">
                        {toEpochMs(row.recordedAt)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
