const axios = require("axios");

/**
 * Fetch recent news headlines for a stock.
 * Primary: NewsAPI (requires API key)
 * Fallback: Yahoo Finance search (no key needed)
 */
async function fetchNewsHeadlines(ticker) {
  // Try NewsAPI first if key is available
  if (process.env.NEWS_API_KEY && process.env.NEWS_API_KEY !== "your_newsapi_key_here") {
    try {
      return await fetchFromNewsAPI(ticker);
    } catch (err) {
      console.warn("⚠️  NewsAPI failed, falling back to Yahoo Finance news:", err.message);
    }
  }

  // Fallback: Yahoo Finance news (always available, no key needed)
  return await fetchFromYahooFinance(ticker);
}

async function fetchFromNewsAPI(ticker) {
  // Clean ticker for search (remove exchange suffixes like .NS, .BO, .L)
  const cleanTicker = ticker.replace(/\.(NS|BO|L|TO|AX|HK|SS|SZ)$/i, "");

  const response = await axios.get("https://newsapi.org/v2/everything", {
    params: {
      q: cleanTicker,
      sortBy: "publishedAt",
      pageSize: 8,
      language: "en",
      apiKey: process.env.NEWS_API_KEY,
    },
    timeout: 5000,
  });

  const articles = response.data?.articles || [];
  return articles
    .filter((a) => a.title && !a.title.includes("[Removed]"))
    .slice(0, 8)
    .map((a) => a.title);
}

async function fetchFromYahooFinance(ticker) {
  const cleanTicker = ticker.replace(/\.(NS|BO|L|TO|AX|HK|SS|SZ)$/i, "");

  try {
    const response = await axios.get(
      "https://query1.finance.yahoo.com/v1/finance/search",
      {
        params: { q: cleanTicker, newsCount: 8, quotesCount: 0 },
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          Accept: "application/json",
        },
        timeout: 5000,
      }
    );

    const news = response.data?.news || [];
    return news.map((n) => n.title).filter(Boolean).slice(0, 8);
  } catch {
    // Return empty — analysis still works without news
    return [];
  }
}

module.exports = { fetchNewsHeadlines };
