require("dotenv").config();
const express = require("express");
const cors = require("cors");
const analyzeRoutes = require("./routes/analyze");

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: "https://stock-analyzer.vercel.app" }));
app.use(express.json());

// Routes
app.use("/api", analyzeRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Stock Analyzer API running" });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health\n`);
});
