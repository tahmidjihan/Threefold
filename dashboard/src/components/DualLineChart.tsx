"use client";

import { useId, useState } from "react";

export type SeriesPoint = { label: string; value: number };
export type Series = {
  key: string;
  label: string;
  color: string;
  data: SeriesPoint[];
};

const WIDTH = 600;
const HEIGHT = 220;
const PAD_X = 10;
const PAD_TOP = 18;
const PAD_BOTTOM = 26;

export function DualLineChart({ series }: { series: Series[] }) {
  const baseId = useId();
  const gradientIds = series.map((s, i) => `${baseId}-${s.key}-${i}`);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const max = Math.max(
    1,
    ...series.flatMap((s) => s.data.map((d) => d.value)),
  );
  const plotWidth = WIDTH - PAD_X * 2;
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;

  const rendered = series.map((s, si) => {
    const points = s.data.map((d, i) => {
      const x =
        s.data.length > 1
          ? PAD_X + (i / (s.data.length - 1)) * plotWidth
          : PAD_X;
      const y = PAD_TOP + plotHeight - (d.value / max) * plotHeight;
      return { x, y, label: d.label, value: d.value };
    });
    const linePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
      .join(" ");
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${(
            PAD_TOP + plotHeight
          ).toFixed(2)} L ${points[0].x.toFixed(2)} ${(
            PAD_TOP + plotHeight
          ).toFixed(2)} Z`
        : "";
    return { si, s, points, linePath, areaPath, gradientId: gradientIds[si] };
  });

  function handleMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * WIDTH;
    let nearest = 0;
    let nearestDist = Infinity;
    for (const r of rendered) {
      r.points.forEach((p, i) => {
        const dist = Math.abs(p.x - relX);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearest = i;
        }
      });
    }
    setHoverIndex(nearest);
  }

  const hovered =
    hoverIndex !== null
      ? rendered.flatMap((r) => r.points)[hoverIndex]
      : null;

  return (
    <div className="relative w-full border border-[#0a0a0a] bg-white p-2 dark:border-zinc-700 dark:bg-zinc-900">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full"
        style={{ height: HEIGHT }}
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIndex(null)}
        role="img"
        aria-label="Leads collected vs outbounded over last 14 days"
      >
        <defs>
          {rendered.map((r) => (
            <linearGradient
              key={r.s.key}
              id={r.gradientId}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor={r.s.color} stopOpacity="0.12" />
              <stop offset="100%" stopColor={r.s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={PAD_X}
            x2={WIDTH - PAD_X}
            y1={PAD_TOP + plotHeight * f}
            y2={PAD_TOP + plotHeight * f}
            stroke="currentColor"
            className="text-[#e5e5e5] dark:text-zinc-700"
            strokeWidth={1}
            strokeDasharray="4 4"
          />
        ))}

        {rendered.map((r) => (
          <g key={r.s.key}>
            {r.areaPath && <path d={r.areaPath} fill={`url(#${r.gradientId})`} />}
            {r.linePath && (
              <path
                d={r.linePath}
                fill="none"
                stroke={r.s.color}
                strokeWidth={2}
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            )}
          </g>
        ))}

        {hovered && (
          <>
            <line
              x1={hovered.x}
              x2={hovered.x}
              y1={PAD_TOP}
              y2={PAD_TOP + plotHeight}
              stroke="currentColor"
              className="text-[#0a0a0a] dark:text-zinc-300"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            {rendered.map((r) => (
              <rect
                key={r.s.key}
                x={r.points[hoverIndex ?? 0]?.x ?? -4}
                y={(r.points[hoverIndex ?? 0]?.y ?? 0) - 4}
                width={8}
                height={8}
                fill={r.s.color}
                stroke="currentColor"
                className="text-white dark:text-zinc-900"
                strokeWidth={2}
              />
            ))}
          </>
        )}
      </svg>

      {hovered && (
        <div
          className="pointer-events-none absolute top-2 -translate-x-1/2 border border-[#0a0a0a] bg-[#0a0a0a] px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-100 dark:bg-white dark:text-black dark:shadow-[2px_2px_0px_0px_#27272a]"
          style={{ left: `${(hovered.x / WIDTH) * 100}%` }}
        >
          <p className="text-[11px] tracking-wide text-white/70 uppercase dark:text-black/60">
            {hovered.label}
          </p>
          {rendered.map((r) => (
            <p
              key={r.s.key}
              className="flex items-center gap-1.5 text-xs font-semibold text-white dark:text-black"
            >
              <span
                className="inline-block size-2 border border-white/70 dark:border-black/50"
                style={{ backgroundColor: r.s.color }}
                aria-hidden
              />
              {r.s.label}: {r.points[hoverIndex ?? 0]?.value ?? 0}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
