const asyncHandler = require('express-async-handler');
const User = require('../models/User');

/**
 * @desc    Get own farmer profile
 * @route   GET /api/farmers/profile
 * @access  Private (farmer)
 */
const getProfile = asyncHandler(async (req, res) => {
  const farmer = await User.findById(req.user._id);
  res.json({ success: true, data: farmer });
});

/**
 * @desc    Request an update to own farmer profile.
 *          Personal information is sensitive (used for land/ID verification),
 *          so changes are NOT applied immediately - they are staged as a
 *          pending request that an admin must approve or reject.
 *          preferredLanguage is a UI-only preference and is applied instantly.
 * @route   PUT /api/farmers/profile
 * @access  Private (farmer)
 */
const updateProfile = asyncHandler(async (req, res) => {
  const sensitiveFields = ['name', 'landSize', 'familyMembers', 'location'];
  const pendingChanges = {};
  sensitiveFields.forEach((field) => {
    if (req.body[field] !== undefined) pendingChanges[field] = req.body[field];
  });

  const farmer = await User.findById(req.user._id);
  if (!farmer) {
    res.status(404);
    throw new Error('Farmer not found');
  }

  // Non-sensitive preference can be applied immediately
  if (req.body.preferredLanguage !== undefined) {
    farmer.preferredLanguage = req.body.preferredLanguage;
  }

  if (Object.keys(pendingChanges).length > 0) {
    farmer.pendingProfileChanges = pendingChanges;
    farmer.profileChangeStatus = 'pending';
    farmer.profileChangeRequestedAt = new Date();
    farmer.profileChangeRejectionReason = null;
  }

  await farmer.save();

  res.json({
    success: true,
    message:
      Object.keys(pendingChanges).length > 0
        ? 'Your profile changes have been submitted and are awaiting admin approval.'
        : 'Preferences updated',
    data: farmer,
  });
});

module.exports = { getProfile, updateProfile };
