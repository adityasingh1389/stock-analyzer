function formatVol(n) {
  if (!n) return "N/A";
  if (n >= 1e9) return (n / 1e9).toFixed(1) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(0) + "K";
  return n.toString();
}

export default function PriceCard({ data }) {
  const pct = data.pctChange;
  const isUp = pct > 0;
  const isDown = pct < 0;
  const isFlat = !isUp && !isDown;

  const changeColor = isUp
    ? "text-emerald-400"
    : isDown
    ? "text-red-400"
    : "text-zinc-400";

  const volBadgeClass =
    data.volDirection === "high"
      ? "bg-amber-950 text-amber-400 border-amber-800"
      : data.volDirection === "low"
      ? "bg-blue-950 text-blue-400 border-blue-800"
      : "bg-zinc-800 text-zinc-400 border-zinc-700";

  return (
    <div className="card p-5 flex items-start justify-between gap-4 flex-wrap">
      {/* Left: identity */}
      <div>
        <div className="font-mono text-xs text-zinc-500 tracking-widest mb-1">
          {data.ticker} · {data.exchange}
        </div>
        <div className="text-lg font-semibold text-zinc-100 mb-0.5">
          {data.longName}
        </div>
        <div className="text-xs text-zinc-500">{data.date}</div>
      </div>

      {/* Right: price data */}
      <div className="text-right">
        <div className={`font-mono text-4xl font-medium leading-none mb-2 ${changeColor}`}>
          {isUp ? "+" : ""}{pct.toFixed(2)}%
        </div>

        <div className="flex gap-4 justify-end flex-wrap">
          <Stat label="Close" value={`${data.currency} ${data.close}`} />
          <Stat label="High" value={data.high} />
          <Stat label="Low" value={data.low} />
          <div className="text-right">
            <div className="label mb-1">Volume</div>
            <div className="font-mono text-xs text-zinc-400 font-medium flex items-center gap-1.5 justify-end">
              {formatVol(data.volume)}
              {data.volDirection !== "normal" && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded border font-mono ${volBadgeClass}`}>
                  {data.volDirection === "high" ? "HIGH" : "LOW"}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="text-right">
      <div className="label mb-1">{label}</div>
      <div className="font-mono text-xs text-zinc-400 font-medium">{value}</div>
    </div>
  );
}
