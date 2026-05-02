const { fetchStockData } = require("../services/marketService");
const { fetchNewsHeadlines } = require("../services/newsService");
const { analyzeWithLLM } = require("../services/llmService");

async function analyzeStock(req, res) {
  const { ticker, date } = req.body;

  // Validate input
  if (!ticker || typeof ticker !== "string") {
    return res.status(400).json({ error: "ticker is required (e.g. AAPL, TSLA)" });
  }

  const cleanTicker = ticker.trim().toUpperCase();

  try {
    console.log(`\n📈 Analyzing ${cleanTicker}${date ? ` on ${date}` : " (latest)"}...`);

    // Step 1: Fetch market data and news in parallel
    const [stockData, headlines] = await Promise.all([
      fetchStockData(cleanTicker, date),
      fetchNewsHeadlines(cleanTicker),
    ]);

    console.log(`✅ Market data: ${stockData.pctChange}% | Volume: ${stockData.volDirection}`);
    console.log(`📰 Found ${headlines.length} headlines`);

    // Step 2: Run LLM analysis
    const analysis = await analyzeWithLLM(stockData, headlines);

    console.log(`🤖 Analysis done. Confidence: ${analysis.confidence}`);

    // Step 3: Return structured response
    return res.json({
      ticker: stockData.ticker,
      longName: stockData.longName,
      date: stockData.date,
      priceChange: `${stockData.pctChange > 0 ? "+" : ""}${stockData.pctChange}%`,
      pctChange: parseFloat(stockData.pctChange),
      close: stockData.close,
      prevClose: stockData.prevClose,
      high: stockData.high,
      low: stockData.low,
      volume: stockData.volume,
      avgVolume: stockData.avgVolume,
      volRatio: stockData.volRatio,
      volDirection: stockData.volDirection,
      currency: stockData.currency,
      exchange: stockData.exchangeName,
      reasons: analysis.reasons,
      summary: analysis.summary,
      confidence: analysis.confidence,
      headlines: headlines.slice(0, 5),
    });
  } catch (err) {
    console.error("❌ Analysis error:", err.message);

    // Send helpful error messages
    if (err.message.includes("No data found")) {
      return res.status(404).json({
        error: `Ticker "${cleanTicker}" not found. Try formats like AAPL, TSLA, RELIANCE.NS`,
      });
    }
    if (err.message.includes("ANTHROPIC_API_KEY")) {
      return res.status(500).json({
        error: "Anthropic API key not configured. Add it to server/.env",
      });
    }
    if (err.message.includes("NEWS_API_KEY")) {
      return res.status(500).json({
        error: "NewsAPI key not configured. Add it to server/.env (analysis will still work without news)",
      });
    }

    return res.status(500).json({ error: err.message });
  }
}

module.exports = { analyzeStock };
