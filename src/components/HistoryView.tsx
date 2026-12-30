import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { DayHistorySummary, PlanConfig } from '../types/routine';

interface HistoryViewProps {
  plan: PlanConfig;
  summaries: DayHistorySummary[];
  onInspectDay: (dayNumber: number) => void;
}

type HistoryFilter = 'all' | 'full' | 'symptoms';

export const HistoryView: React.FC<HistoryViewProps> = ({
  plan,
  summaries,
  onInspectDay,
}) => {
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [search, setSearch] = useState('');

  const chronological = useMemo(
    () => [...summaries].sort((a, b) => a.dayNumber - b.dayNumber),
    [summaries]
  );

  const filteredSummaries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return summaries.filter((row) => {
      if (filter === 'full' && (row.totalStepsCount === 0 || row.completedCount < row.totalStepsCount)) {
        return false;
      }
      if (filter === 'symptoms' && !row.symptomLog) {
        return false;
      }
      if (q) {
        const dayStr = `day ${row.dayNumber}`;
        const noteStr = row.symptomLog?.notes?.toLowerCase() ?? '';
        return dayStr.includes(q) || noteStr.includes(q);
      }
      return true;
    });
  }, [summaries, filter, search]);

  const stats = useMemo(() => {
    const loggedDays = summaries.length;
    const totalPossible = summaries.reduce((acc, s) => acc + s.totalStepsCount, 0);
    const totalDone = summaries.reduce((acc, s) => acc + s.completedCount, 0);
    const avgCompletion = totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0;

    const symptomRows = summaries.filter((s) => s.symptomLog !== null);
    const avgPain =
      symptomRows.length > 0
        ? (
            symptomRows.reduce((acc, s) => acc + (s.symptomLog?.painScore ?? 0), 0) /
            symptomRows.length
          ).toFixed(1)
        : '—';

    return { loggedDays, avgCompletion, avgPain, symptomCount: symptomRows.length };
  }, [summaries]);

  // SVG trend geometry
  const chartWidth = 760;
  const chartHeight = 200;
  const padLeft = 36;
  const padRight = 24;
  const padTop = 18;
  const padBottom = 30;
  const innerW = chartWidth - padLeft - padRight;
  const innerH = chartHeight - padTop - padBottom;

  const painPoints = useMemo(() => {
    if (chronological.length === 0) return [];
    const stepX =
      chronological.length > 1 ? innerW / (chronological.length - 1) : innerW / 2;
    return chronological
      .map((item, idx) => {
        if (!item.symptomLog) return null;
        const x = padLeft + (chronological.length > 1 ? idx * stepX : innerW / 2);
        const y = padTop + innerH - ((item.symptomLog.painScore - 1) / 9) * innerH;
        return { dayNumber: item.dayNumber, painScore: item.symptomLog.painScore, x, y };
      })
      .filter((p): p is NonNullable<typeof p> => p !== null);
  }, [chronological, innerH, innerW]);

  const painPath = painPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Day History &amp; Pain Trend
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Combined projection of <span className="font-mono text-slate-700">completions</span> and{' '}
          <span className="font-mono text-slate-700">symptoms</span> across your {plan.durationDays}
          -day routine.
        </p>
      </div>

      {/* Flat metrics strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-white">
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500">Days Tracked</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {stats.loggedDays}
            <span className="text-xs font-normal text-slate-500"> / {plan.durationDays}</span>
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500">Average Adherence</p>
          <p className="mt-1.5 text-2xl font-semibold text-emerald-700 font-mono tabular-nums">
            {stats.avgCompletion}%
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500">Average Pain Score</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {stats.avgPain}
            <span className="text-xs font-normal text-slate-500"> / 10</span>
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500">Symptom Entries</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {stats.symptomCount}
          </p>
        </div>
      </div>

      {/* Completion vs Pain Score Trend Chart */}
      <section className="border border-slate-200 rounded-lg p-5 bg-white">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Adherence &amp; Pain Curve</h2>
            <p className="text-xs text-slate-500">
              Shaded bars show daily step adherence; line tracks reported pain score (1–10).
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2.5 rounded-xs bg-emerald-100 border border-emerald-300" />
              Completion %
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-slate-900" />
              Pain Score (1–10)
            </span>
          </div>
        </div>

        {chronological.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Complete a step or save a symptom log to plot your daily trend.
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-52 min-w-[540px]"
              role="img"
              aria-label="Daily step adherence and pain score trend chart"
            >
              {/* Horizontal reference lines (10, 5, 1) */}
              {[10, 5, 1].map((tick) => {
                const y = padTop + innerH - ((tick - 1) / 9) * innerH;
                return (
                  <g key={tick}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={chartWidth - padRight}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray={tick === 1 ? undefined : '3 3'}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {/* Completion bars */}
              {chronological.map((item, idx) => {
                const stepX =
                  chronological.length > 1 ? innerW / (chronological.length - 1) : innerW / 2;
                const centerX =
                  padLeft + (chronological.length > 1 ? idx * stepX : innerW / 2);
                const pct =
                  item.totalStepsCount > 0 ? item.completedCount / item.totalStepsCount : 0;
                const barW = Math.min(34, Math.max(14, innerW / Math.max(chronological.length * 2.2, 6)));
                const barH = pct * innerH;
                return (
                  <g key={item.dayNumber}>
                    <rect
                      x={centerX - barW / 2}
                      y={padTop + innerH - barH}
                      width={barW}
                      height={barH}
                      rx={3}
                      className="fill-emerald-100 stroke-emerald-300"
                      strokeWidth={1}
                    />
                    <text
                      x={centerX}
                      y={chartHeight - 8}
                      textAnchor="middle"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      D{item.dayNumber}
                    </text>
                  </g>
                );
              })}

              {/* Pain line */}
              {painPoints.length > 1 && (
                <path
                  d={painPath}
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Pain markers */}
              {painPoints.map((pt) => (
                <g key={pt.dayNumber}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={4}
                    className="fill-white stroke-slate-900"
                    strokeWidth={2}
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 9}
                    textAnchor="middle"
                    className="fill-slate-900 text-[10px] font-mono font-medium"
                  >
                    {pt.painScore}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}
      </section>

      {/* Filter bar + High-density history table */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search day or notes..."
              className="w-full h-9 pl-9 pr-3 rounded-md border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            />
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {(
              [
                { id: 'all', label: 'All Days' },
                { id: 'full', label: '100% Complete' },
                { id: 'symptoms', label: 'With Symptoms' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === item.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
          {filteredSummaries.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-slate-900">No matching days found</p>
              <p className="mt-1 text-xs text-slate-500">
                Try clearing your search query or switching the filter back to All Days.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-2.5 px-4">Day</th>
                    <th className="py-2.5 px-4">Steps Completed</th>
                    <th className="py-2.5 px-4">Pain Score</th>
                    <th className="py-2.5 px-4">Symptom Notes</th>
                    <th className="py-2.5 px-4 text-right">Open</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredSummaries.map((row) => {
                    const pct =
                      row.totalStepsCount > 0
                        ? Math.round((row.completedCount / row.totalStepsCount) * 100)
                        : 0;
                    const score = row.symptomLog?.painScore;
                    const painColor =
                      score === undefined
                        ? 'text-slate-400'
                        : score <= 3
                          ? 'text-emerald-700'
                          : score <= 6
                            ? 'text-amber-700'
                            : 'text-red-700';

                    return (
                      <tr
                        key={row.dayNumber}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                          Day {row.dayNumber}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums whitespace-nowrap">
                          <span className="text-slate-900">
                            {row.completedCount}/{row.totalStepsCount}
                          </span>
                          <span className="ml-2 text-xs text-slate-500">{pct}%</span>
                        </td>
                        <td className={`py-3 px-4 font-mono tabular-nums whitespace-nowrap font-medium ${painColor}`}>
                          {score !== undefined ? `${score}/10` : '—'}
                        </td>
                        <td className="py-3 px-4 text-slate-600 max-w-md truncate">
                          {row.symptomLog?.notes || (
                            <span className="text-slate-400">No notes recorded</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onInspectDay(row.dayNumber)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-900"
                          >
                            View Day
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
