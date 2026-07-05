const asyncHandler = require('express-async-handler');
const Crop = require('../models/Crop');
const User = require('../models/User');
const generateFarmerReportPDF = require('../utils/generatePDF');

/**
 * @desc    Get aggregated dashboard summary (totals, year-wise breakdown, crop-wise breakdown)
 * @route   GET /api/reports/summary
 * @access  Private (farmer)
 */
const getSummary = asyncHandler(async (req, res) => {
  const crops = await Crop.find({ farmer: req.user._id }).sort({ year: 1 });

  const totalInvestment = crops.reduce((sum, c) => sum + c.totalInvestment, 0);
  const totalRevenue = crops.reduce((sum, c) => sum + c.totalRevenue, 0);
  const netProfit = totalRevenue - totalInvestment;

  // Year-wise aggregation (for bar/line charts)
  const yearMap = {};
  crops.forEach((c) => {
    if (!yearMap[c.year]) {
      yearMap[c.year] = { year: c.year, investment: 0, revenue: 0, netProfit: 0 };
    }
    yearMap[c.year].investment += c.totalInvestment;
    yearMap[c.year].revenue += c.totalRevenue;
    yearMap[c.year].netProfit += c.netProfit;
  });
  const yearWise = Object.values(yearMap).sort((a, b) => a.year - b.year);

  // Crop-wise aggregation (for pie chart of yield/investment distribution)
  const cropMap = {};
  crops.forEach((c) => {
    if (!cropMap[c.cropName]) {
      cropMap[c.cropName] = { cropName: c.cropName, totalYield: 0, totalInvestment: 0, totalRevenue: 0 };
    }
    cropMap[c.cropName].totalYield += c.yieldProduced?.value || 0;
    cropMap[c.cropName].totalInvestment += c.totalInvestment;
    cropMap[c.cropName].totalRevenue += c.totalRevenue;
  });
  const cropWise = Object.values(cropMap);

  res.json({
    success: true,
    data: {
      totalInvestment,
      totalRevenue,
      netProfit,
      recordCount: crops.length,
      yearWise,
      cropWise,
    },
  });
});

/**
 * @desc    Export farmer's report as PDF
 * @route   GET /api/reports/export/pdf
 * @access  Private (farmer)
 */
const exportPDF = asyncHandler(async (req, res) => {
  const farmer = await User.findById(req.user._id);
  const crops = await Crop.find({ farmer: req.user._id }).sort({ year: 1 });

  if (crops.length === 0) {
    res.status(400);
    throw new Error('No crop records available to generate a report');
  }

  generateFarmerReportPDF(res, farmer, crops);
});

module.exports = { getSummary, exportPDF };
