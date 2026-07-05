const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Crop = require('../models/Crop');

/**
 * @desc    Get all farmers (with optional status filter)
 * @route   GET /api/admin/farmers?status=pending
 * @access  Private (admin)
 */
const getAllFarmers = asyncHandler(async (req, res) => {
  const filter = { role: 'farmer' };
  if (req.query.status) filter.approvalStatus = req.query.status;

  const farmers = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: farmers.length, data: farmers });
});

/**
 * @desc    Get single farmer details (for verification review)
 * @route   GET /api/admin/farmers/:id
 * @access  Private (admin)
 */
const getFarmerById = asyncHandler(async (req, res) => {
  const farmer = await User.findOne({ _id: req.params.id, role: 'farmer' });
  if (!farmer) {
    res.status(404);
    throw new Error('Farmer not found');
  }
  res.json({ success: true, data: farmer });
});

/**
 * @desc    Get a farmer's complete record: profile + every crop/financial
 *          entry they've ever submitted + aggregated totals. This lets an
 *          admin view the full picture for any farmer, not just their
 *          verification documents.
 * @route   GET /api/admin/farmers/:id/details
 * @access  Private (admin)
 */
const getFarmerFullDetails = asyncHandler(async (req, res) => {
  const farmer = await User.findOne({ _id: req.params.id, role: 'farmer' });
  if (!farmer) {
    res.status(404);
    throw new Error('Farmer not found');
  }

  const crops = await Crop.find({ farmer: farmer._id }).sort({ year: -1, createdAt: -1 });

  const totalInvestment = crops.reduce((sum, c) => sum + c.totalInvestment, 0);
  const totalRevenue = crops.reduce((sum, c) => sum + c.totalRevenue, 0);
  const netProfit = totalRevenue - totalInvestment;

  const yearMap = {};
  crops.forEach((c) => {
    if (!yearMap[c.year]) yearMap[c.year] = { year: c.year, investment: 0, revenue: 0, netProfit: 0 };
    yearMap[c.year].investment += c.totalInvestment;
    yearMap[c.year].revenue += c.totalRevenue;
    yearMap[c.year].netProfit += c.netProfit;
  });

  res.json({
    success: true,
    data: {
      farmer,
      crops,
      summary: {
        totalInvestment,
        totalRevenue,
        netProfit,
        recordCount: crops.length,
        yearWise: Object.values(yearMap).sort((a, b) => a.year - b.year),
      },
    },
  });
});

/**
 * @desc    Approve a farmer's registration
 * @route   PUT /api/admin/farmers/:id/approve
 * @access  Private (admin)
 */
const approveFarmer = asyncHandler(async (req, res) => {
  const farmer = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'farmer' },
    { isApproved: true, approvalStatus: 'approved', rejectionReason: null },
    { new: true }
  );
  if (!farmer) {
    res.status(404);
    throw new Error('Farmer not found');
  }
  res.json({ success: true, message: 'Farmer approved', data: farmer });
});

/**
 * @desc    Reject a farmer's registration
 * @route   PUT /api/admin/farmers/:id/reject
 * @access  Private (admin)
 */
const rejectFarmer = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const farmer = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'farmer' },
    { isApproved: false, approvalStatus: 'rejected', rejectionReason: reason || 'Not specified' },
    { new: true }
  );
  if (!farmer) {
    res.status(404);
    throw new Error('Farmer not found');
  }
  res.json({ success: true, message: 'Farmer rejected', data: farmer });
});

/**
 * @desc    Activate/deactivate a farmer account
 * @route   PUT /api/admin/farmers/:id/toggle-active
 * @access  Private (admin)
 */
const toggleActive = asyncHandler(async (req, res) => {
  const farmer = await User.findOne({ _id: req.params.id, role: 'farmer' });
  if (!farmer) {
    res.status(404);
    throw new Error('Farmer not found');
  }
  farmer.isActive = !farmer.isActive;
  await farmer.save();
  res.json({ success: true, message: `Farmer account ${farmer.isActive ? 'activated' : 'deactivated'}`, data: farmer });
});

/**
 * @desc    Get all farmers with a pending profile change request
 * @route   GET /api/admin/profile-requests
 * @access  Private (admin)
 */
const getProfileChangeRequests = asyncHandler(async (req, res) => {
  const farmers = await User.find({ role: 'farmer', profileChangeStatus: 'pending' }).sort({
    profileChangeRequestedAt: -1,
  });
  res.json({ success: true, count: farmers.length, data: farmers });
});

/**
 * @desc    Approve a farmer's pending profile change - applies the staged
 *          fields to the real profile and clears the pending state.
 * @route   PUT /api/admin/profile-requests/:id/approve
 * @access  Private (admin)
 */
const approveProfileChange = asyncHandler(async (req, res) => {
  const farmer = await User.findOne({ _id: req.params.id, role: 'farmer' });
  if (!farmer) {
    res.status(404);
    throw new Error('Farmer not found');
  }
  if (!farmer.pendingProfileChanges || farmer.profileChangeStatus !== 'pending') {
    res.status(400);
    throw new Error('No pending profile change for this farmer');
  }

  Object.assign(farmer, farmer.pendingProfileChanges);
  farmer.pendingProfileChanges = null;
  farmer.profileChangeStatus = 'none';
  farmer.profileChangeRequestedAt = null;
  await farmer.save();

  res.json({ success: true, message: 'Profile change approved and applied', data: farmer });
});

/**
 * @desc    Reject a farmer's pending profile change
 * @route   PUT /api/admin/profile-requests/:id/reject
 * @access  Private (admin)
 */
const rejectProfileChange = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const farmer = await User.findOne({ _id: req.params.id, role: 'farmer' });
  if (!farmer) {
    res.status(404);
    throw new Error('Farmer not found');
  }
  if (!farmer.pendingProfileChanges || farmer.profileChangeStatus !== 'pending') {
    res.status(400);
    throw new Error('No pending profile change for this farmer');
  }

  farmer.pendingProfileChanges = null;
  farmer.profileChangeStatus = 'rejected';
  farmer.profileChangeRejectionReason = reason || 'Not specified';
  await farmer.save();

  res.json({ success: true, message: 'Profile change rejected', data: farmer });
});

/**
 * @desc    Platform-wide stats for admin dashboard
 * @route   GET /api/admin/stats
 * @access  Private (admin)
 */
const getPlatformStats = asyncHandler(async (req, res) => {
  const totalFarmers = await User.countDocuments({ role: 'farmer' });
  const pendingApprovals = await User.countDocuments({ role: 'farmer', approvalStatus: 'pending' });
  const approvedFarmers = await User.countDocuments({ role: 'farmer', approvalStatus: 'approved' });
  const totalCropRecords = await Crop.countDocuments();

  res.json({
    success: true,
    data: { totalFarmers, pendingApprovals, approvedFarmers, totalCropRecords },
  });
});

module.exports = {
  getAllFarmers,
  getFarmerById,
  getFarmerFullDetails,
  approveFarmer,
  rejectFarmer,
  toggleActive,
  getPlatformStats,
  getProfileChangeRequests,
  approveProfileChange,
  rejectProfileChange,
};
