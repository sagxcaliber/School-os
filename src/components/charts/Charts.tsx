import React from 'react';

export const DualBarChart: React.FC<{
  data: Array<{ label: string; primary: number; secondary: number }>;
  primaryLabel: string;
  secondaryLabel: string;
  formatValue?: (v: number) => string;
  height?: number;
}> = ({ data, primaryLabel, secondaryLabel, formatValue = (v) => String(v), height = 210 }) => {
  const maxVal = Math.max(1, ...data.flatMap((d) => [d.primary, d.secondary]));

  return (
    <div className="w-full">
      <div className="flex items-center justify-end gap-5 mb-3 text-xs text-slate-600 dark:text-slate-400">
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 dark:bg-blue-500 inline-block" />
          {primaryLabel}
        </span>
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 dark:bg-slate-600 inline-block" />
          {secondaryLabel}
        </span>
      </div>
      <div className="flex items-end gap-3 sm:gap-5 pt-4 border-b border-slate-200 dark:border-slate-800" style={{ height }}>
        {data.map((item) => {
          const h1 = Math.max(6, Math.round((item.primary / maxVal) * (height - 44)));
          const h2 = Math.max(6, Math.round((item.secondary / maxVal) * (height - 44)));
          return (
            <div key={item.label} className="flex-1 flex flex-col items-center justify-end h-full group">
              <div className="flex items-end gap-1.5 w-full justify-center">
                <div className="relative flex flex-col items-center">
                  <span className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mb-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {formatValue(item.primary)}
                  </span>
                  <div
                    className="w-5 sm:w-7 rounded-t-sm bg-blue-600 dark:bg-blue-500 transition-all duration-300"
                    style={{ height: h1 }}
                    title={`${primaryLabel}: ${formatValue(item.primary)}`}
                  />
                </div>
                <div className="relative flex flex-col items-center">
                  <span className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mb-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {formatValue(item.secondary)}
                  </span>
                  <div
                    className="w-5 sm:w-7 rounded-t-sm bg-slate-300 dark:bg-slate-600 transition-all duration-300"
                    style={{ height: h2 }}
                    title={`${secondaryLabel}: ${formatValue(item.secondary)}`}
                  />
                </div>
              </div>
              <span className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const SingleBarChart: React.FC<{
  data: Array<{ label: string; value: number; highlight?: boolean }>;
  suffix?: string;
  height?: number;
}> = ({ data, suffix = '%', height = 180 }) => {
  const maxVal = Math.max(100, ...data.map((d) => d.value));
  return (
    <div className="flex items-end gap-2 sm:gap-3 pt-4 border-b border-slate-200 dark:border-slate-800" style={{ height }}>
      {data.map((d) => {
        const barH = Math.max(8, Math.round((d.value / maxVal) * (height - 42)));
        return (
          <div key={d.label} className="flex-1 flex flex-col items-center justify-end h-full">
            <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300 mb-1">
              {d.value}
              {suffix}
            </span>
            <div
              className={`w-full max-w-[34px] rounded-t-sm transition-all duration-300 ${
                d.highlight
                  ? 'bg-amber-500 dark:bg-amber-400'
                  : 'bg-blue-600/85 dark:bg-blue-500/85'
              }`}
              style={{ height: barH }}
            />
            <span className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-400 truncate max-w-full">
              {d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const TrendLineChart: React.FC<{
  points: Array<{ label: string; value: number }>;
  strokeClass?: string;
  suffix?: string;
}> = ({ points, strokeClass = 'stroke-blue-600 dark:stroke-blue-400', suffix = '%' }) => {
  const width = 420;
  const height = 135;
  const padX = 24;
  const padY = 18;
  const minV = Math.min(...points.map((p) => p.value), 65);
  const maxV = Math.max(...points.map((p) => p.value), 100);
  const range = Math.max(1, maxV - minV);

  const coords = points.map((p, i) => {
    const x = padX + (i / Math.max(1, points.length - 1)) * (width - padX * 2);
    const y = height - padY - ((p.value - minV) / range) * (height - padY * 2);
    return { ...p, x, y };
  });

  const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-36 overflow-visible">
        {[0.25, 0.5, 0.75].map((ratio) => {
          const y = padY + ratio * (height - padY * 2);
          return (
            <line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeDasharray="3 3"
              strokeWidth={1}
            />
          );
        })}
        <polyline
          fill="none"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={strokeClass}
          points={polyline}
        />
        {coords.map((c) => (
          <g key={c.label}>
            <circle cx={c.x} cy={c.y} r={4} className="fill-white dark:fill-slate-900 stroke-blue-600 dark:stroke-blue-400" strokeWidth={2} />
            <text
              x={c.x}
              y={c.y - 10}
              textAnchor="middle"
              className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono"
            >
              {c.value}
              {suffix}
            </text>
            <text
              x={c.x}
              y={height - 2}
              textAnchor="middle"
              className="fill-slate-500 dark:fill-slate-400 text-[10px]"
            >
              {c.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

export const DonutGauge: React.FC<{
  percentage: number;
  label: string;
  sublabel: string;
  colorClass?: string;
}> = ({ percentage, label, sublabel, colorClass = 'stroke-blue-600 dark:stroke-blue-500' }) => {
  const clamped = Math.max(0, Math.min(100, percentage));
  const r = 52;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex items-center gap-6">
      <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
        <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128">
          <circle
            cx="64"
            cy="64"
            r={r}
            fill="none"
            strokeWidth="12"
            className="stroke-slate-100 dark:stroke-slate-800"
          />
          <circle
            cx="64"
            cy="64"
            r={r}
            fill="none"
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={`${colorClass} transition-all duration-500`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {clamped}%
          </span>
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{sublabel}</p>
      </div>
    </div>
  );
};

export const AttendanceHeatmap: React.FC<{
  days: Array<{ date: string; pct: number }>;
}> = ({ days }) => {
  const getCellColor = (pct: number) => {
    if (pct >= 94) return 'bg-emerald-600 dark:bg-emerald-500 text-white';
    if (pct >= 88) return 'bg-emerald-400/80 dark:bg-emerald-600/80 text-slate-950 dark:text-white';
    if (pct >= 80) return 'bg-amber-400/80 dark:bg-amber-600/80 text-slate-950 dark:text-white';
    return 'bg-red-500/85 dark:bg-red-600 text-white';
  };

  return (
    <div>
      <div className="grid grid-cols-7 sm:grid-cols-11 md:grid-cols-14 gap-1.5">
        {days.map((d) => (
          <div
            key={d.date}
            title={`${d.date}: ${d.pct}% present`}
            className={`h-8 rounded-md flex flex-col items-center justify-center text-[10px] font-mono tabular-nums ${getCellColor(
              d.pct
            )}`}
          >
            <span>{d.date.slice(8)}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-emerald-600 inline-block" /> 94%+ High
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-emerald-400/80 inline-block" /> 88–93% Normal
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-amber-400/80 inline-block" /> 80–87% Dip
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-red-500/85 inline-block" /> &lt;80% Alert
        </span>
      </div>
    </div>
  );
};
