import { useState } from 'react';
import { PersonAvatar } from './TechIcon';

export interface TimeSeriesPoint {
  label: string;
  primary: number;
  secondary?: number;
}

/** Smooth interactive SVG cubic-bezier area + line chart */
export function SplineAreaChart({
  data,
  primaryLabel,
  secondaryLabel,
  height = 176,
}: {
  data: TimeSeriesPoint[];
  primaryLabel: string;
  secondaryLabel?: string;
  height?: number;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 560;
  const padL = 30;
  const padR = 14;
  const padT = 14;
  const padB = 24;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.primary, d.secondary ?? 0])
  );
  const yTop = Math.ceil(maxVal * 1.15);

  const toX = (i: number) =>
    data.length <= 1 ? padL + innerW / 2 : padL + (i / (data.length - 1)) * innerW;
  const toY = (v: number) => padT + innerH - (v / yTop) * innerH;

  const buildSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  };

  const primaryPts = data.map((d, i) => ({ x: toX(i), y: toY(d.primary) }));
  const secondaryPts = data.map((d, i) => ({
    x: toX(i),
    y: toY(d.secondary ?? 0),
  }));

  const primaryLine = buildSmoothPath(primaryPts);
  const primaryArea = `${primaryLine} L ${primaryPts[primaryPts.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${primaryPts[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

  const secondaryLine = secondaryLabel ? buildSmoothPath(secondaryPts) : '';
  const secondaryArea = secondaryLabel
    ? `${secondaryLine} L ${secondaryPts[secondaryPts.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${secondaryPts[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
    : '';

  const gridTicks = [0, 0.5, 1].map((t) => Math.round(yTop * t));
  const hovered = hoverIdx !== null ? data[hoverIdx] : null;
  const hoveredPt = hoverIdx !== null ? primaryPts[hoverIdx] : null;

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="uAreaBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="uAreaEmerald" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10E896" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#10E896" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {gridTicks.map((val, idx) => {
          const y = toY(val);
          return (
            <g key={idx}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke="var(--u-rule)"
                strokeDasharray={idx === 0 ? undefined : '3 3'}
                strokeWidth="1"
              />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                fill="var(--u-faint)"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {val}
              </text>
            </g>
          );
        })}

        {secondaryLabel && (
          <>
            <path d={secondaryArea} fill="url(#uAreaEmerald)" />
            <path
              d={secondaryLine}
              fill="none"
              stroke="#10E896"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        )}

        <path d={primaryArea} fill="url(#uAreaBlue)" />
        <path
          d={primaryLine}
          fill="none"
          stroke="#3B82F6"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {hoverIdx !== null && hoveredPt && (
          <g>
            <line
              x1={hoveredPt.x}
              x2={hoveredPt.x}
              y1={padT}
              y2={padT + innerH}
              stroke="var(--u-rule-strong)"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
            <circle
              cx={hoveredPt.x}
              cy={hoveredPt.y}
              r="4.5"
              fill="#3B82F6"
              stroke="var(--u-surface)"
              strokeWidth="2"
            />
            {secondaryLabel && (
              <circle
                cx={secondaryPts[hoverIdx].x}
                cy={secondaryPts[hoverIdx].y}
                r="4"
                fill="#10E896"
                stroke="var(--u-surface)"
                strokeWidth="2"
              />
            )}
          </g>
        )}

        {data.map((d, i) => (
          <text
            key={d.label}
            x={toX(i)}
            y={height - 5}
            textAnchor="middle"
            fill={hoverIdx === i ? 'var(--u-ink)' : 'var(--u-faint)'}
            fontWeight={hoverIdx === i ? 600 : 400}
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            {d.label}
          </text>
        ))}

        {data.map((d, i) => {
          const colW = innerW / Math.max(1, data.length - 1);
          const x = toX(i) - colW / 2;
          return (
            <rect
              key={d.label}
              x={Math.max(0, x)}
              y={0}
              width={colW}
              height={height}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoverIdx(i)}
            />
          );
        })}
      </svg>

      {hovered && hoverIdx !== null && (
        <div
          style={{
            backgroundColor: 'var(--u-surface-3)',
            borderColor: 'var(--u-rule-strong)',
            color: 'var(--u-ink)',
            left: `${Math.min(76, Math.max(8, (hoverIdx / Math.max(1, data.length - 1)) * 84))}%`,
          }}
          className="pointer-events-none absolute top-1 z-10 rounded-lg border px-2.5 py-1.5 text-[11px] shadow-xl"
        >
          <div className="font-mono font-semibold opacity-75">{hovered.label}</div>
          <div className="mt-0.5 flex items-center gap-2 whitespace-nowrap">
            <span className="inline-block h-2 w-2 rounded-full bg-[#3b82f6]" />
            <span>{primaryLabel}:</span>
            <strong className="tabular-nums">{hovered.primary}</strong>
          </div>
          {secondaryLabel && hovered.secondary !== undefined && (
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="inline-block h-2 w-2 rounded-full bg-[#10e896]" />
              <span>{secondaryLabel}:</span>
              <strong className="tabular-nums">{hovered.secondary}</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function DonutBreakdown({
  slices,
  centerValue,
  centerLabel,
  onSliceClick,
  activeLabel,
}: {
  slices: DonutSlice[];
  centerValue: string | number;
  centerLabel: string;
  onSliceClick?: (label: string) => void;
  activeLabel?: string | null;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const total = Math.max(1, slices.reduce((acc, s) => acc + s.value, 0));
  const r = 38;
  const c = 2 * Math.PI * r;

  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative h-28 w-28 shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="var(--u-surface-3)"
            strokeWidth="11"
          />
          {slices.map((s) => {
            const len = (s.value / total) * c;
            const dashOffset = -offset;
            offset += len;
            const isHighlighted =
              hovered === s.label || activeLabel === s.label;
            return (
              <circle
                key={s.label}
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={isHighlighted ? '13.5' : '11'}
                strokeDasharray={`${Math.max(0, len - 2)} ${c}`}
                strokeDashoffset={dashOffset}
                className="cursor-pointer transition-all duration-150"
                onMouseEnter={() => setHovered(s.label)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSliceClick?.(s.label)}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display tabular-nums text-[18px] font-bold leading-none">
            {hovered
              ? slices.find((s) => s.label === hovered)?.value ?? centerValue
              : centerValue}
          </span>
          <span
            style={{ color: 'var(--u-muted)' }}
            className="mt-0.5 text-[10px] font-medium"
          >
            {hovered ?? centerLabel}
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-1.5">
        {slices.map((s) => {
          const pct = Math.round((s.value / total) * 100);
          const isHighlighted =
            hovered === s.label || activeLabel === s.label;
          return (
            <button
              key={s.label}
              type="button"
              onMouseEnter={() => setHovered(s.label)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSliceClick?.(s.label)}
              style={{
                backgroundColor: isHighlighted
                  ? 'var(--u-surface-2)'
                  : 'transparent',
              }}
              className="flex w-full items-center justify-between rounded-md px-2 py-1 text-left text-[12px] transition-colors"
            >
              <span className="flex items-center gap-2">
                <span
                  style={{ backgroundColor: s.color }}
                  className="h-2.5 w-2.5 rounded-xs"
                />
                <span className={isHighlighted ? 'font-semibold' : 'font-medium'}>
                  {s.label}
                </span>
              </span>
              <span className="tabular-nums font-mono text-[11.5px]">
                <strong>{s.value}</strong>{' '}
                <span style={{ color: 'var(--u-faint)' }}>({pct}%)</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PipelineFunnel({
  steps,
}: {
  steps: { label: string; count: number; pct: number; color: string }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {steps.map((step, i) => (
        <div
          key={step.label}
          style={{
            backgroundColor: 'var(--u-surface-2)',
            borderColor: 'var(--u-rule)',
          }}
          className="relative overflow-hidden rounded-lg border p-3"
        >
          <div className="flex items-center justify-between text-[11px]">
            <span style={{ color: 'var(--u-muted)' }} className="font-medium">
              0{i + 1} · {step.label}
            </span>
            <span className="tabular-nums font-mono font-semibold">
              {step.pct}%
            </span>
          </div>
          <div className="font-display mt-1 tabular-nums text-[19px] font-bold">
            {step.count}
          </div>
          <div
            style={{ backgroundColor: 'var(--u-surface-3)' }}
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
          >
            <div
              style={{ width: `${step.pct}%`, backgroundColor: step.color }}
              className="h-full rounded-full transition-all duration-300"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ActivityHeatmap({
  cells,
}: {
  cells: { date: string; count: number }[];
}) {
  const [hovered, setHovered] = useState<{ date: string; count: number } | null>(
    null
  );

  const weeks: { date: string; count: number }[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  const getColor = (count: number) => {
    if (count === 0) return 'var(--u-surface-3)';
    if (count === 1) return 'rgba(16, 232, 150, 0.28)';
    if (count === 2) return 'rgba(16, 232, 150, 0.6)';
    return '#10E896';
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[11.5px]">
        <span style={{ color: 'var(--u-muted)' }} className="font-mono">
          {hovered
            ? `${hovered.count} contribution${hovered.count === 1 ? '' : 's'} on ${hovered.date}`
            : '12-week verified commit & PR cadence'}
        </span>
        <div style={{ color: 'var(--u-faint)' }} className="flex items-center gap-1 text-[10.5px]">
          <span>Less</span>
          {[0, 1, 2, 3].map((lvl) => (
            <span
              key={lvl}
              style={{ backgroundColor: getColor(lvl) }}
              className="inline-block h-2.5 w-2.5 rounded-[2px]"
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-1">
        {weeks.map((week, wIdx) => (
          <div key={wIdx} className="flex flex-col gap-1">
            {week.map((day) => (
              <div
                key={day.date}
                onMouseEnter={() => setHovered(day)}
                onMouseLeave={() => setHovered(null)}
                style={{ backgroundColor: getColor(day.count) }}
                className="h-3 w-3 cursor-pointer rounded-[2px] transition-transform hover:scale-125"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Overlapping portrait / initials avatar stack */
export function AvatarStack({ names }: { names: string[] }) {
  return (
    <div className="flex -space-x-2">
      {names.slice(0, 4).map((name, idx) => (
        <PersonAvatar
          key={name + idx}
          name={name}
          size={26}
          className="ring-2 ring-[var(--u-surface)]"
        />
      ))}
    </div>
  );
}
