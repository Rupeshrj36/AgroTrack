const asyncHandler = require('express-async-handler');
const Crop = require('../models/Crop');
const User = require('../models/User');
const recommendCrops = require('../utils/recommendCrop');

/**
 * Ensures a farmer never allocates more land to crops in a given year+season
 * than they actually own. Land is naturally reused across different
 * seasons on the same plot (e.g. wheat in Rabi, soybean in Kharif on the
 * same field), so the check is scoped to (year, season) rather than summed
 * across a farmer's entire history - that would incorrectly block a
 * perfectly normal crop rotation.
 *
 * @param {ObjectId} farmerId
 * @param {number} year
 * @param {string} season
 * @param {number} landUsed - land being requested for the crop being saved
 * @param {ObjectId|null} excludeCropId - the crop's own id, when editing (so it doesn't double-count itself)
 * @returns {string|null} an error message if it would exceed available land, otherwise null
 */
const checkLandAvailability = async (farmerId, year, season, landUsed, excludeCropId = null) => {
  if (!landUsed || landUsed <= 0) return null; // nothing to validate

  const farmer = await User.findById(farmerId).select('landSize');
  if (!farmer?.landSize) return null; // no land size on file - nothing to compare against

  const filter = { farmer: farmerId, year, season };
  if (excludeCropId) filter._id = { $ne: excludeCropId };

  const existing = await Crop.find(filter).select('landUsed');
  const alreadyUsed = existing.reduce((sum, c) => sum + (c.landUsed || 0), 0);
  const totalAfter = alreadyUsed + Number(landUsed);

  if (totalAfter > farmer.landSize) {
    const available = Math.max(farmer.landSize - alreadyUsed, 0);
    return (
      `This exceeds your available land for ${season} ${year}. You own ${farmer.landSize} acre(s) total, ` +
      `${alreadyUsed} already allocated to other crops this season, leaving ${available} acre(s) available.`
    );
  }
  return null;
};

/**
 * @desc    Add a new yearly crop record
 * @route   POST /api/crops
 * @access  Private (farmer)
 */
const addCrop = asyncHandler(async (req, res) => {
  const landError = await checkLandAvailability(req.user._id, req.body.year, req.body.season, req.body.landUsed);
  if (landError) {
    res.status(400);
    throw new Error(landError);
  }
  const crop = await Crop.create({ ...req.body, farmer: req.user._id });
  res.status(201).json({ success: true, message: 'Crop record added', data: crop });
});

/**
 * @desc    Get all crop records for the logged-in farmer (optionally filtered by year)
 * @route   GET /api/crops?year=2024
 * @access  Private (farmer)
 */
const getMyCrops = asyncHandler(async (req, res) => {
  const filter = { farmer: req.user._id };
  if (req.query.year) filter.year = Number(req.query.year);
  if (req.query.cropName) filter.cropName = new RegExp(req.query.cropName, 'i');

  const crops = await Crop.find(filter).sort({ year: -1, createdAt: -1 });
  res.json({ success: true, count: crops.length, data: crops });
});

/**
 * @desc    Get a single crop record
 * @route   GET /api/crops/:id
 * @access  Private (farmer - own records only)
 */
const getCropById = asyncHandler(async (req, res) => {
  const crop = await Crop.findOne({ _id: req.params.id, farmer: req.user._id });
  if (!crop) {
    res.status(404);
    throw new Error('Crop record not found');
  }
  res.json({ success: true, data: crop });
});

/**
 * @desc    Update a crop record
 * @route   PUT /api/crops/:id
 * @access  Private (farmer - own records only)
 */
const updateCrop = asyncHandler(async (req, res) => {
  let crop = await Crop.findOne({ _id: req.params.id, farmer: req.user._id });
  if (!crop) {
    res.status(404);
    throw new Error('Crop record not found');
  }

  const year = req.body.year ?? crop.year;
  const season = req.body.season ?? crop.season;
  const landUsed = req.body.landUsed ?? crop.landUsed;
  const landError = await checkLandAvailability(req.user._id, year, season, landUsed, crop._id);
  if (landError) {
    res.status(400);
    throw new Error(landError);
  }

  Object.assign(crop, req.body);
  await crop.save(); // triggers pre-save recalculation of totals

  res.json({ success: true, message: 'Crop record updated', data: crop });
});

/**
 * @desc    Delete a crop record
 * @route   DELETE /api/crops/:id
 * @access  Private (farmer - own records only)
 */
const deleteCrop = asyncHandler(async (req, res) => {
  const crop = await Crop.findOneAndDelete({ _id: req.params.id, farmer: req.user._id });
  if (!crop) {
    res.status(404);
    throw new Error('Crop record not found');
  }
  res.json({ success: true, message: 'Crop record deleted' });
});

/**
 * @desc    Get crop recommendations, computed live from current database
 *          records (not static/hardcoded):
 *            1. "personal" - scored from THIS farmer's own crop history.
 *            2. "community" - scored from every other approved farmer's
 *               crop records in the same district (falling back to the
 *               same state, then the whole platform, if too few farmers
 *               share a district). This means recommendations improve
 *               automatically as more farmers add records - a brand-new
 *               farmer with zero history still gets a real, current,
 *               data-backed suggestion instead of "not enough data".
 * @route   GET /api/crops/recommendations
 * @access  Private (farmer)
 */
const getRecommendations = asyncHandler(async (req, res) => {
  const myCrops = await Crop.find({ farmer: req.user._id }).lean();
  const personal = recommendCrops(myCrops);

  const me = await User.findById(req.user._id).select('location');

  let scopeLabel = 'the whole AgroTrack platform';
  let communityFarmerFilter = { role: 'farmer', approvalStatus: 'approved' };

  if (me?.location?.district) {
    const districtPeers = await User.find({
      role: 'farmer',
      approvalStatus: 'approved',
      'location.district': me.location.district,
    }).distinct('_id');

    if (districtPeers.length >= 2) {
      communityFarmerFilter = { _id: { $in: districtPeers } };
      scopeLabel = `farmers in ${me.location.district}`;
    } else if (me.location.state) {
      const statePeers = await User.find({
        role: 'farmer',
        approvalStatus: 'approved',
        'location.state': me.location.state,
      }).distinct('_id');
      if (statePeers.length >= 2) {
        communityFarmerFilter = { _id: { $in: statePeers } };
        scopeLabel = `farmers in ${me.location.state}`;
      }
    }
  }

  const communityFarmerIds = await User.find(communityFarmerFilter).distinct('_id');
  const communityCrops = await Crop.find({ farmer: { $in: communityFarmerIds } }).lean();
  const community = recommendCrops(communityCrops);

  res.json({
    success: true,
    personal,
    community: { ...community, scopeLabel, farmerCount: communityFarmerIds.length },
  });
});

module.exports = {
  addCrop,
  getMyCrops,
  getCropById,
  updateCrop,
  deleteCrop,
  getRecommendations,
};
