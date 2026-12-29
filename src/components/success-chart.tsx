import { successTrend } from "@/lib/demo-data";

const width = 760;
const height = 250;
const left = 42;
const right = 14;
const top = 16;
const bottom = 34;
const minValue = 94;
const maxValue = 100;

export function SuccessChart() {
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const baseline = height - bottom;
  const points = successTrend.map((point, index) => {
    const x = left + (index * plotWidth) / (successTrend.length - 1);
    const y = top + ((maxValue - point.value) / (maxValue - minValue)) * plotHeight;
    return { ...point, x, y };
  });
  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const first = points[0];
  const last = points.at(-1);
  const areaPath =
    first && last ? `${linePath} L ${last.x} ${baseline} L ${first.x} ${baseline} Z` : "";
  const gridValues = [94, 96, 98, 100];

  return (
    <div
      className="h-[250px] w-full"
      role="img"
      aria-label="Synthetic 24-hour payment success rate trend"
    >
      <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="success-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {gridValues.map((value) => {
          const y = top + ((maxValue - value) / (maxValue - minValue)) * plotHeight;
          return (
            <g key={value}>
              <line
                x1={left}
                x2={width - right}
                y1={y}
                y2={y}
                stroke="var(--grid)"
                strokeDasharray="3 5"
              />
              <text
                x={left - 10}
                y={y + 3}
                textAnchor="end"
                fill="var(--muted-foreground)"
                fontSize="10"
              >
                {value}%
              </text>
            </g>
          );
        })}
        <path d={areaPath} fill="url(#success-fill)" />
        <path
          d={linePath}
          fill="none"
          stroke="var(--chart-1)"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map((point, index) => (
          <g key={point.time}>
            <circle
              cx={point.x}
              cy={point.y}
              r={index === points.length - 1 ? 4 : 2.5}
              fill={index === points.length - 1 ? "var(--primary)" : "var(--chart-1)"}
              opacity={index === points.length - 1 ? 1 : 0.55}
            >
              <title>{`${point.time} · ${point.value}% synthetic success rate`}</title>
            </circle>
            {index % 4 === 0 || index === points.length - 1 ? (
              <text
                x={point.x}
                y={height - 10}
                textAnchor="middle"
                fill="var(--muted-foreground)"
                fontSize="10"
              >
                {point.time}
              </text>
            ) : null}
          </g>
        ))}
      </svg>
    </div>
  );
}
