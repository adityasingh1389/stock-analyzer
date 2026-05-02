export default function AnalysisCard({ data }) {
  const confidenceConfig = {
    High: { cls: "bg-emerald-950 text-emerald-400 border-emerald-800", dot: "bg-emerald-400" },
    Medium: { cls: "bg-amber-950 text-amber-400 border-amber-800", dot: "bg-amber-400" },
    Low: { cls: "bg-red-950 text-red-400 border-red-800", dot: "bg-red-400" },
  };

  const conf = confidenceConfig[data.confidence] || confidenceConfig.Medium;

  return (
    <div className="card p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="label">Analysis</span>
        <span className={`flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-full border ${conf.cls}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${conf.dot}`} />
          {data.confidence} confidence
        </span>
      </div>

      {/* Summary */}
      {data.summary && (
        <p className="text-sm text-zinc-400 italic mb-4 pb-4 border-b border-zinc-800 leading-relaxed">
          "{data.summary}"
        </p>
      )}

      {/* Reasons */}
      <div className="space-y-0">
        {data.reasons.map((reason, i) => (
          <div
            key={i}
            className="flex gap-3 py-3.5 border-b border-zinc-800/70 last:border-0"
          >
            <span className="font-mono text-[11px] text-zinc-600 pt-0.5 flex-shrink-0 w-5">
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className="text-sm text-zinc-200 leading-relaxed">{reason}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
