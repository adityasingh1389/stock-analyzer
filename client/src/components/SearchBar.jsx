import { useState } from "react";

const EXAMPLES = ["AAPL", "TSLA", "NVDA", "AMZN", "RELIANCE.NS", "TCS.NS"];

export default function SearchBar({ onAnalyze, loading }) {
  const [ticker, setTicker] = useState("");
  const [date, setDate] = useState("");

  const today = new Date().toISOString().split("T")[0];

  function handleSubmit(e) {
    e.preventDefault();
    if (!ticker.trim()) return;
    onAnalyze(ticker.trim().toUpperCase(), date || null);
  }

  function setExample(t) {
    setTicker(t);
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex gap-2 mb-3">
        {/* Ticker input */}
        <div className="relative flex-1">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-zinc-500 pointer-events-none select-none">
            $
          </span>
          <input
            type="text"
            value={ticker}
            onChange={(e) => setTicker(e.target.value.toUpperCase())}
            placeholder="AAPL, TSLA, RELIANCE.NS..."
            maxLength={15}
            autoFocus
            className="w-full h-11 bg-zinc-900 border border-zinc-700 hover:border-zinc-600 focus:border-zinc-400 focus:outline-none rounded-lg pl-8 pr-4 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 transition-colors"
          />
        </div>

        {/* Date picker */}
        <input
          type="date"
          value={date}
          max={today}
          onChange={(e) => setDate(e.target.value)}
          className="h-11 bg-zinc-900 border border-zinc-700 hover:border-zinc-600 focus:border-zinc-400 focus:outline-none rounded-lg px-3 text-sm text-zinc-400 transition-colors w-40"
        />

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !ticker.trim()}
          className="h-11 px-5 bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-sm rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 whitespace-nowrap"
        >
          {loading ? "Analyzing..." : "Analyze"}
        </button>
      </form>

      {/* Example chips */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-zinc-600">Try:</span>
        {EXAMPLES.map((t) => (
          <button
            key={t}
            onClick={() => setExample(t)}
            className="font-mono text-xs px-2.5 py-1 rounded-full border border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-600 transition-colors"
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}
