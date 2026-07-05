/**
 * recommendCrops
 * ----------------
 * A lightweight, explainable rule-based recommendation engine (no external ML
 * service required). It analyzes a farmer's own historical crop records and
 * scores each crop the farmer has grown using:
 *   1. Average profit margin (revenue vs investment)
 *   2. Consistency (how often the crop resulted in profit, not just one lucky year)
 *   3. Recency (recent trends are weighted slightly higher than old ones)
 *
 * This is intentionally transparent/deterministic ("basic AI/logic-based"
 * per the spec) so results can be explained to a non-technical farmer.
 *
 * @param {Array} cropRecords - array of Crop documents (plain objects) for one farmer
 * @returns {Array} sorted list of recommendations with reasoning
 */
function recommendCrops(cropRecords) {
  if (!cropRecords || cropRecords.length === 0) {
    return {
      recommendations: [],
      message:
        'Not enough historical data yet. Add at least one full year of crop records to get recommendations.',
    };
  }

  const currentYear = new Date().getFullYear();

  // Group records by crop name
  const grouped = {};
  cropRecords.forEach((record) => {
    const key = record.cropName.trim().toLowerCase();
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(record);
  });

  const scored = Object.entries(grouped).map(([cropName, records]) => {
    let weightedProfitSum = 0;
    let weightSum = 0;
    let profitableYears = 0;
    let totalInvestment = 0;
    let totalRevenue = 0;

    records.forEach((r) => {
      // Recent years count more: weight decays by 0.85 per year of age
      const age = Math.max(0, currentYear - r.year);
      const weight = Math.pow(0.85, age);

      const margin =
        r.totalInvestment > 0 ? (r.netProfit / r.totalInvestment) * 100 : r.netProfit > 0 ? 100 : 0;

      weightedProfitSum += margin * weight;
      weightSum += weight;
      if (r.netProfit > 0) profitableYears += 1;

      totalInvestment += r.totalInvestment || 0;
      totalRevenue += r.totalRevenue || 0;
    });

    const avgWeightedMarginPct = weightSum > 0 ? weightedProfitSum / weightSum : 0;
    const consistencyPct = (profitableYears / records.length) * 100;

    // Combined score: 70% weight on profitability, 30% on consistency
    const score = avgWeightedMarginPct * 0.7 + consistencyPct * 0.3;

    return {
      cropName: records[0].cropName, // preserve original casing
      timesGrown: records.length,
      avgProfitMarginPct: Number(avgWeightedMarginPct.toFixed(2)),
      consistencyPct: Number(consistencyPct.toFixed(2)),
      totalInvestment,
      totalRevenue,
      score: Number(score.toFixed(2)),
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const recommendations = scored.map((c, idx) => ({
    rank: idx + 1,
    cropName: c.cropName,
    score: c.score,
    reason:
      c.avgProfitMarginPct >= 0
        ? `Historically profitable (avg margin ${c.avgProfitMarginPct}%) with ${c.consistencyPct}% of years in profit across ${c.timesGrown} season(s).`
        : `Historically resulted in losses (avg margin ${c.avgProfitMarginPct}%). Consider reducing investment or switching crops.`,
  }));

  return {
    recommendations,
    topPick: recommendations[0]?.cropName || null,
    message: 'Recommendations generated based on your own historical yield and profit data.',
  };
}

module.exports = recommendCrops;
