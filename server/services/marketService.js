const axios = require("axios");

/**
 * Fetch OHLCV data from Yahoo Finance (no API key required)
 * @param {string} ticker - Stock ticker (e.g. AAPL, RELIANCE.NS)
 * @param {string|null} date - Optional date string YYYY-MM-DD
 */
async function fetchStockData(ticker, date = null) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}`;

  const params = {
    interval: "1d",
    range: "10d", // fetch 10 days so we always have a previous close
    events: "history",
  };

  let response;
  try {
    response = await axios.get(url, {
      params,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Accept: "application/json",
      },
      timeout: 8000,
    });
  } catch (err) {
    if (err.response?.status === 404) {
      throw new Error(`No data found for ticker: ${ticker}`);
    }
    throw new Error(`Yahoo Finance request failed: ${err.message}`);
  }

  const result = response.data?.chart?.result?.[0];
  if (!result) {
    throw new Error(`No data found for ticker: ${ticker}`);
  }

  const { timestamp, indicators, meta } = result;
  const { close, volume, high, low, open } = indicators.quote[0];

  // Find the target index (latest non-null, or closest to requested date)
  let idx = close.length - 1;
  while (idx > 0 && close[idx] == null) idx--;

  if (date) {
    const targetTs = new Date(date).getTime() / 1000;
    let closest = idx;
    let minDiff = Infinity;
    for (let i = 0; i < timestamp.length; i++) {
      const diff = Math.abs(timestamp[i] - targetTs);
      if (diff < minDiff && close[i] != null) {
        minDiff = diff;
        closest = i;
      }
    }
    idx = closest;
  }

  // Ensure we have a previous close
  let prevIdx = idx - 1;
  while (prevIdx >= 0 && close[prevIdx] == null) prevIdx--;

  const closePrice = close[idx];
  const prevClose =
    prevIdx >= 0 ? close[prevIdx] : meta.previousClose || meta.chartPreviousClose;

  if (!closePrice || !prevClose) {
    throw new Error(`Insufficient price data for ${ticker}`);
  }

  const pctChange = ((closePrice - prevClose) / prevClose) * 100;

  // Volume ratio vs recent average (5-day)
  const recentVols = volume.slice(Math.max(0, idx - 5), idx).filter(Boolean);
  const avgVolume =
    recentVols.length > 0
      ? recentVols.reduce((a, b) => a + b, 0) / recentVols.length
      : volume[idx];
  const volRatio = volume[idx] / Math.max(avgVolume, 1);

  const tradingDate = new Date(timestamp[idx] * 1000).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return {
    ticker: meta.symbol || ticker,
    longName: meta.longName || meta.shortName || ticker,
    close: closePrice.toFixed(2),
    prevClose: prevClose.toFixed(2),
    pctChange: pctChange.toFixed(2),
    open: open[idx]?.toFixed(2) || null,
    high: high[idx]?.toFixed(2) || null,
    low: low[idx]?.toFixed(2) || null,
    volume: volume[idx],
    avgVolume: Math.round(avgVolume),
    volRatio: volRatio.toFixed(2),
    volDirection:
      volRatio > 1.8 ? "high" : volRatio < 0.5 ? "low" : "normal",
    unusualVolume: volRatio > 1.8 || volRatio < 0.5,
    currency: meta.currency || "USD",
    exchangeName: meta.exchangeName || "",
    date: tradingDate,
  };
}

// Format large numbers for display
function formatVolume(n) {
  if (!n) return "N/A";
  if (n >= 1e9) return (n / 1e9).toFixed(1) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(0) + "K";
  return n.toString();
}

module.exports = { fetchStockData, formatVolume };
