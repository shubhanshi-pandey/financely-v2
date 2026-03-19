// src/ml/anomalyDetection.js
export function detectAnomaly(transaction, userStats = {}) {
  const { amount = 0, type = "expense", tag = "" } = transaction;
  const { avgExpense = 0, avgIncome = 0, maxExpense = 0, expenseHistory = [] } = userStats;

  let score = 0;

  if (type === "expense" && maxExpense > 0 && amount > maxExpense * 1.3) {
    score += 0.5;
  }

  if (type === "expense" && avgExpense > 0 && amount > avgExpense * 2) {
    score += 0.35;
  }

  if (type === "expense" && expenseHistory.length >= 3) {
    const sorted = [...expenseHistory].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)] || avgExpense;
    if (amount > median * 2.5) score += 0.25;
  }

  const riskyTags = ["misc", "other", "unknown", "unverified"];
  if (tag && riskyTags.includes(String(tag).toLowerCase())) score += 0.15;

  if (type === "income") score -= 0.5;

  let raw = Math.max(0, score);
  if (raw > 1) raw = 1;

  const finalScore = Math.round(raw * 100) / 100;

  const isAnomaly = finalScore > 0.6;

  return { score: finalScore.toFixed(2), isAnomaly };
}
