import { useState } from "react";
import SearchBar from "./components/SearchBar";
import PriceCard from "./components/PriceCard";
import AnalysisCard from "./components/AnalysisCard";
import NewsCard from "./components/NewsCard";
import LoadingState from "./components/LoadingState";
import ErrorMessage from "./components/ErrorMessage";
import { analyzeStock } from "./services/api";

export default function App() {
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function handleAnalyze(ticker, date) {
    setLoading(true);
    setError(null);
    setResult(null);
    setLoadingStep(0);

    // Simulate step progression for UX
    const stepTimer1 = setTimeout(() => setLoadingStep(1), 1500);
    const stepTimer2 = setTimeout(() => setLoadingStep(2), 3000);

    try {
      const data = await analyzeStock(ticker, date);
      setResult(data);
    } catch (err) {
      let msg = "Something went wrong. Is the server running?";
      if (err?.response?.data?.error) {
        msg = String(err.response.data.error);
      } else if (err?.message) {
        msg = String(err.message);
      }
      setError(msg);
    } finally {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-12">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight mb-1">
            Why did my stock move?
          </h1>
          <p className="text-sm text-zinc-500">
            Trader-grade explanations for any ticker, powered by AI
          </p>
        </div>

        {/* Search */}
        <div className="mb-8">
          <SearchBar onAnalyze={handleAnalyze} loading={loading} />
        </div>

        {/* States */}
        {loading && <LoadingState step={loadingStep} />}
        {error && <ErrorMessage message={error} />}

        {result && !loading && (
          <div className="space-y-3">
            <PriceCard data={result} />
            <AnalysisCard data={result} />
            <NewsCard headlines={result.headlines} />
          </div>
        )}

        {/* Empty state */}
        {!loading && !result && !error && (
          <div className="text-center py-16">
            <p className="font-mono text-xs text-zinc-700">
              Enter a ticker above to get started
            </p>
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-center text-xs text-zinc-700 mt-8">
          AI-generated analysis. Not financial advice.
        </p>
      </div>
    </div>
  );
}
