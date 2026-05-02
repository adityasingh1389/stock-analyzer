const STEPS = [
  "Fetching market data...",
  "Pulling recent headlines...",
  "Running LLM analysis...",
];

export default function LoadingState({ step = 0 }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      {/* Animated dots */}
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-pulse"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
      <p className="font-mono text-xs text-zinc-500">{STEPS[step] || STEPS[0]}</p>
    </div>
  );
}
