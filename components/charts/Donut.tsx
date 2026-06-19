export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

/** Anillo de dona en SVG para desglose por categoría. */
export function Donut({
  segments,
  size = 168,
  thickness = 22,
  centerTop,
  centervalue,
}: {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
  centerTop?: string;
  centervalue?: string;
}) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((s, x) => s + x.value, 0);

  let offset = 0;

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={thickness}
        />
        {total > 0 &&
          segments.map((s, i) => {
            const len = (s.value / total) * c;
            const circle = (
              <circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={thickness}
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-offset}
              />
            );
            offset += len;
            return circle;
          })}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          {centerTop && (
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              {centerTop}
            </p>
          )}
          {centervalue && (
            <p className="text-lg font-extrabold tracking-tight tabular">{centervalue}</p>
          )}
        </div>
      </div>
    </div>
  );
}
