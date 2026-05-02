import axios from "axios";

const api = axios.create({
  baseURL: "https://stock-analyzer-1uwc.onrender.com/api",
  timeout: 30000,
});

export async function analyzeStock(ticker, date = null) {
  const payload = { ticker };
  if (date) payload.date = date;

  const response = await api.post("/analyze", payload);
  return response.data;
}
