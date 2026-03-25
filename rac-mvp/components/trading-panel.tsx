import { TradeSide } from "@/lib/types";

export function TradingPanel({
  currentPrice,
  signal,
  marketSeries,
  tradeAmount,
  onTradeAmountChange,
  onSubmit,
  disabled
}: {
  currentPrice: number;
  signal: string;
  marketSeries: number[];
  tradeAmount: string;
  onTradeAmountChange: (value: string) => void;
  onSubmit: (side: TradeSide) => void;
  disabled?: boolean;
}) {
  return (
    <section className="card-surface grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-4">
        <div>
          <div className="eyebrow">Trading Protocol simulator</div>
          <h2 className="font-display text-3xl text-ink">Open a mock trade</h2>
        </div>
        <div className="pixel-subpanel p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-smoke">Market view</div>
              <div className="mt-3">
                <div className="pixel-readout">${currentPrice.toFixed(2)}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs uppercase tracking-[0.2em] text-smoke">Market tape</div>
              <div className="mt-3 inline-flex border-2 border-ink bg-[#fff1b8] px-4 py-2 font-display text-4xl leading-none tracking-[0.08em] text-ink">
                {signal}
              </div>
            </div>
          </div>
          <div className="mt-5">
            <MarketChart points={marketSeries} />
          </div>
        </div>
      </div>
      <div className="pixel-panel space-y-4 border-2 border-ink bg-ink p-5 text-sand">
        <label className="block text-sm font-semibold uppercase tracking-[0.18em] text-sand/70">
          Trade amount
          <input
            type="number"
            min="1"
            step="1"
            value={tradeAmount}
            onChange={(event) => onTradeAmountChange(event.target.value)}
            className="mt-3 w-full border-2 border-white/15 bg-white/10 px-4 py-3 text-base text-sand outline-none transition focus:border-gold/60"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSubmit("LONG")}
            className="border-2 border-black/20 bg-moss px-4 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Long
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSubmit("SHORT")}
            className="border-2 border-black/20 bg-ember px-4 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Short
          </button>
        </div>
        <p className="text-sm leading-6 text-sand/75">
          Each trade closes immediately against a deterministic mock price move. The history you build here is what the Trading Protocol uses
          to evaluate Trading Reputation Bond eligibility.
        </p>
      </div>
    </section>
  );
}

function MarketChart({ points }: { points: number[] }) {
  const width = 640;
  const height = 220;
  const padding = 20;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = Math.max(max - min, 1);

  const mappedPoints = points.map((point, index) => {
    const x = padding + (index / Math.max(points.length - 1, 1)) * (width - padding * 2);
    const y = height - padding - ((point - min) / range) * (height - padding * 2);
    return { x: Math.round(x), y: Math.round(y), value: point };
  });

  const stepPath = mappedPoints.reduce((path, point, index) => {
    if (index === 0) {
      return `M ${point.x} ${point.y}`;
    }

    return `${path} H ${point.x} V ${point.y}`;
  }, "");

  const areaPath = mappedPoints.reduce((path, point, index) => {
    if (index === 0) {
      return `M ${point.x} ${height - padding} V ${point.y}`;
    }

    return `${path} H ${point.x} V ${point.y}`;
  }, "");

  const finalAreaPath = `${areaPath} V ${height - padding} Z`;
  const lastPoint = points[points.length - 1];

  return (
    <div className="overflow-hidden border-2 border-ink bg-[#fff1b8]">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-[220px] w-full" shapeRendering="crispEdges">
        <defs>
          <pattern id="chart-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(24,21,19,0.14)" strokeWidth="1" />
          </pattern>
        </defs>

        <rect x="0" y="0" width={width} height={height} fill="url(#chart-grid)" />
        <path d={finalAreaPath} fill="rgba(108, 87, 255, 0.18)" />
        <path d={stepPath} fill="none" stroke="#181513" strokeWidth="4" strokeLinejoin="miter" strokeLinecap="square" />

        {mappedPoints.map((point, index) => {
          return <rect key={`${point.value}-${index}`} x={point.x - 4} y={point.y - 4} width="8" height="8" fill="#ff7f50" />;
        })}

        <rect x={width - 144} y={8} width="112" height="30" fill="#181513" stroke="#f5d76a" strokeWidth="2" />
        <text x={width - 132} y={30} fill="#f5d76a" fontSize="22" fontFamily="var(--font-display)" letterSpacing="2">
          NOW {lastPoint.toFixed(2)}
        </text>
      </svg>
    </div>
  );
}
