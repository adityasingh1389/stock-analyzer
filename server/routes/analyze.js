const express = require("express");
const router = express.Router();
const { analyzeStock } = require("../controllers/analyzeController");

// POST /api/analyze
// Body: { ticker: "AAPL", date: "2024-01-15" (optional) }
router.post("/analyze", analyzeStock);

module.exports = router;
