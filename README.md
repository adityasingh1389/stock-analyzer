# 📈 Why Did My Stock Move?

A full-stack web app that gives **trader-grade AI explanations** for any stock's daily move.

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **AI**: Anthropic Claude (claude-sonnet)
- **Market Data**: Yahoo Finance (free, no key needed)
- **News**: NewsAPI (free tier) + Yahoo Finance fallback

---

## 🔑 API Keys You Need

### 1. Anthropic API Key (required for AI analysis)
1. Go to https://console.anthropic.com
2. Sign up / log in
3. Click **API Keys** → **Create Key**
4. Copy the key

### 2. NewsAPI Key (optional — Yahoo Finance news works without it)
1. Go to https://newsapi.org
2. Click **Get API Key** (free: 100 requests/day)
3. Copy the key

---

## 🚀 Setup & Run

### Step 1 — Install dependencies

```bash
# Install server deps
cd server
npm install

# Install client deps
cd ../client
npm install
```

### Step 2 — Configure environment

```bash
# In the server directory:
cd server
cp .env.example .env
```

Open `server/.env` and fill in your keys:

```env
ANTHROPIC_API_KEY=sk-ant-...your-key-here...
NEWS_API_KEY=your-newsapi-key-here   # optional
PORT=3001
```

### Step 3 — Run the app

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
# → Server running at http://localhost:3001
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
# → App running at http://localhost:5173
```

Open http://localhost:5173 in your browser.

---

## 📁 Project Structure

```
stock-analyzer/
├── server/
│   ├── index.js                  # Express app entry
│   ├── .env.example              # Copy to .env and fill in keys
│   ├── routes/
│   │   └── analyze.js            # POST /api/analyze
│   ├── controllers/
│   │   └── analyzeController.js  # Request orchestration
│   └── services/
│       ├── marketService.js      # Yahoo Finance OHLCV data
│       ├── newsService.js        # NewsAPI + Yahoo fallback
│       └── llmService.js         # Anthropic Claude analysis
│
└── client/
    ├── src/
    │   ├── App.jsx               # Root component + state
    │   ├── components/
    │   │   ├── SearchBar.jsx     # Ticker + date input
    │   │   ├── PriceCard.jsx     # Price move display
    │   │   ├── AnalysisCard.jsx  # AI reasons + confidence
    │   │   ├── NewsCard.jsx      # Source headlines
    │   │   ├── LoadingState.jsx  # Animated loading
    │   │   └── ErrorMessage.jsx  # Error display
    │   └── services/
    │       └── api.js            # Axios API client
    └── vite.config.js            # Dev proxy to backend
```

---

## 🌐 Supported Tickers

| Market | Format | Example |
|--------|--------|---------|
| US | Ticker | `AAPL`, `TSLA`, `NVDA` |
| India (NSE) | `.NS` suffix | `RELIANCE.NS`, `TCS.NS` |
| India (BSE) | `.BO` suffix | `RELIANCE.BO` |
| UK | `.L` suffix | `HSBA.L` |
| Canada | `.TO` suffix | `SHOP.TO` |

---

## 🔌 API Reference

### POST /api/analyze

**Request:**
```json
{
  "ticker": "AAPL",
  "date": "2024-01-15"  // optional, defaults to latest
}
```

**Response:**
```json
{
  "ticker": "AAPL",
  "longName": "Apple Inc.",
  "date": "Mon, Jan 15 2024",
  "priceChange": "+2.3%",
  "pctChange": 2.3,
  "close": "185.92",
  "high": "186.40",
  "low": "183.21",
  "volume": 54321000,
  "volDirection": "high",
  "reasons": [
    "Strong earnings beat drove institutional buying above key $180 resistance",
    "Services revenue growth of 14% YoY exceeded analyst estimates of 11%",
    "High volume (2.1x avg) confirms conviction — not a technical dead-cat bounce"
  ],
  "confidence": "High",
  "summary": "Earnings-driven breakout with institutional confirmation.",
  "headlines": ["Apple Reports Record Q4 Revenue...", "..."]
}
```

---

## 🛠️ Troubleshooting

**"Server not running" error in browser**
→ Make sure `npm run dev` is running in the `server/` directory

**"Invalid API key" error**
→ Check `server/.env` has the correct `ANTHROPIC_API_KEY` value

**Ticker not found**
→ Try adding exchange suffix: `RELIANCE.NS` not `RELIANCE`

**No news showing**
→ Normal — NewsAPI free tier has limits. Yahoo Finance fallback is used.
