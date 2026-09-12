type Segment = { label: string; value: number; color: string };

export function DonutChart({
  data,
  centerLabel,
  centerValue,
  size = 160,
}: {
  data: Segment[];
  centerLabel: string;
  centerValue: string;
  size?: number;
}) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const radius = 70;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;
  const gap = total > 0 ? 6 : 0;

  type Arc = { label: string; color: string; dash: number; dashOffset: number };
  const { arcs } = data
    .filter((d) => d.value > 0)
    .reduce<{ arcs: Arc[]; offset: number }>(
      (acc, d) => {
        const segLen = total > 0 ? (d.value / total) * circumference : 0;
        const dash = Math.max(segLen - gap, 0);
        const arc: Arc = {
          label: d.label,
          color: d.color,
          dash,
          dashOffset: -acc.offset,
        };
        return { arcs: [...acc.arcs, arc], offset: acc.offset + segLen };
      },
      { arcs: [], offset: 0 },
    );

  return (
    <div
      className="relative shrink-0 border border-[#0a0a0a] bg-[#fafafa] dark:border-zinc-700 dark:bg-zinc-800"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${centerLabel}: ${centerValue}`}
    >
      <svg viewBox="0 0 200 200" width={size} height={size} className="block">
        <g transform="rotate(-90 100 100)">
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-[#0a0a0a]/10 dark:text-white/10"
            strokeWidth={1}
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            className="text-white dark:text-zinc-900"
            stroke="currentColor"
            strokeWidth={strokeWidth}
          />
          {arcs.map((arc) => (
            <circle
              key={arc.label}
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth={strokeWidth - 2}
              strokeLinecap="butt"
              strokeDasharray={`${arc.dash} ${circumference - arc.dash}`}
              strokeDashoffset={arc.dashOffset}
            />
          ))}
        </g>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/0">
        <span className="text-xl font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">
          {centerValue}
        </span>
        <span className="text-[11px] font-medium tracking-widest text-[#737373] uppercase dark:text-zinc-500">
          {centerLabel}
        </span>
      </div>
    </div>
  );
}
