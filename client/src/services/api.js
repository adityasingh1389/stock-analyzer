import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 30000, // 30s — LLM can be slow
});

/**
 * Analyze why a stock moved
 * @param {string} ticker - e.g. "AAPL", "RELIANCE.NS"
 * @param {string|null} date - optional "YYYY-MM-DD"
 */
export async function analyzeStock(ticker, date = null) {
  const payload = { ticker };
  if (date) payload.date = date;

  const response = await api.post("/analyze", payload);
  return response.data;
}
