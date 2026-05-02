const axios = require("axios");
const { formatVolume } = require("./marketService");

const SYSTEM_PROMPT = `You are a professional equity market analyst at a top-tier trading firm (think Jane Street, Goldman Sachs).

Given stock price data and recent news headlines, explain why the stock moved.

Rules:
- Be concise — max 5 bullet points, each under 30 words
- Avoid generic statements like "markets were volatile" or "investor sentiment shifted"
- Prioritize causality over correlation — what CAUSED the move?
- Use trading language: breakout, short covering, earnings beat, sector rotation, profit-taking, technical support/resistance, mean reversion, gap fill, gamma squeeze, etc.
- If uncertain, say "likely driven by" rather than stating as fact
- For flat moves (<0.5%), explain the LACK of catalysts
- For high-volume moves, explain what the volume indicates
- For low-volume moves, note the reduced reliability

Always return ONLY a valid JSON object — no markdown, no explanation outside JSON:
{
  "reasons": ["reason 1", "reason 2", "reason 3"],
  "confidence": "High|Medium|Low",
  "summary": "One punchy sentence summarizing the move"
}

Confidence guide:
- High: clear news catalyst + volume confirms
- Medium: partial catalyst or technical-only explanation
- Low: no clear catalyst found, speculative`;

/**
 * Send stock data + headlines to Groq (free) for analysis
 * Model: llama-3.3-70b-versatile (free tier, no credit card needed)
 * Sign up: https://console.groq.com
 */
async function analyzeWithLLM(stockData, headlines) {
  if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === "your_groq_api_key_here") {
    throw new Error(
      "GROQ_API_KEY not set. Get a FREE key at https://console.groq.com — no credit card needed. Then add it to server/.env"
    );
  }

  const pct = parseFloat(stockData.pctChange);
  const direction = pct > 0 ? "up" : pct < 0 ? "down" : "flat";
  const absPct = Math.abs(pct).toFixed(2);
  const headlineText =
    headlines.length > 0
      ? headlines.map((h, i) => `${i + 1}. ${h}`).join("\n")
      : "No recent news headlines found.";

  const userMessage = `Stock: ${stockData.ticker} (${stockData.longName})
Date: ${stockData.date}
Exchange: ${stockData.exchangeName} | Currency: ${stockData.currency}

PRICE DATA:
• Move: ${pct > 0 ? "+" : ""}${stockData.pctChange}% (${direction})
• Close: ${stockData.currency} ${stockData.close} | Prev close: ${stockData.currency} ${stockData.prevClose}
• High: ${stockData.high} | Low: ${stockData.low}
• Intraday range: ${((parseFloat(stockData.high) - parseFloat(stockData.low)) / parseFloat(stockData.prevClose) * 100).toFixed(2)}%

VOLUME DATA:
• Volume: ${formatVolume(stockData.volume)} (${stockData.volRatio}x vs 5-day avg)
• Volume classification: ${stockData.volDirection.toUpperCase()} volume${
    stockData.volDirection === "high"
      ? " — confirms conviction behind the move"
      : stockData.volDirection === "low"
      ? " — low conviction, treat analysis with caution"
      : ""
  }

RECENT NEWS HEADLINES:
${headlineText}

Explain in 3-5 bullet points why ${stockData.ticker} moved ${direction} ${absPct}% today. Return ONLY the JSON object.`;

  let responseText;
  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.3-70b-versatile",
        max_tokens: 1024,
        temperature: 0.3,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMessage },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 20000,
      }
    );

    responseText = response.data.choices?.[0]?.message?.content || "";
  } catch (err) {
    if (err.response?.status === 401) {
      throw new Error("Invalid Groq API key. Check your server/.env file.");
    }
    if (err.response?.status === 429) {
      throw new Error("Groq rate limit hit. Wait a moment and try again.");
    }
    throw new Error(`LLM request failed: ${err.response?.data?.error?.message || err.message}`);
  }

  // Parse JSON response
  try {
    const clean = responseText.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    if (!Array.isArray(parsed.reasons) || parsed.reasons.length === 0) {
      throw new Error("Invalid response structure");
    }

    return {
      reasons: parsed.reasons,
      confidence: parsed.confidence || "Medium",
      summary: parsed.summary || "",
    };
  } catch {
    console.warn("⚠️  JSON parse failed, using raw text");
    return {
      reasons: [responseText.slice(0, 300)],
      confidence: "Low",
      summary: "",
    };
  }
}

module.exports = { analyzeWithLLM };
