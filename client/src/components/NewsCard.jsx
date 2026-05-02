export default function NewsCard({ headlines }) {
  if (!headlines || headlines.length === 0) return null;

  return (
    <div className="card p-5">
      <div className="label mb-3">Source headlines</div>
      <div className="space-y-0">
        {headlines.map((headline, i) => (
          <div
            key={i}
            className="flex gap-3 py-2.5 border-b border-zinc-800/70 last:border-0"
          >
            <span className="text-zinc-700 text-xs font-mono pt-0.5 flex-shrink-0">—</span>
            <p className="text-xs text-zinc-500 leading-relaxed">{headline}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
