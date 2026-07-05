const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

/**
 * @desc    Register a new farmer (pending admin approval)
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerFarmer = asyncHandler(async (req, res) => {
  const { name, email, phone, password, landSize, familyMembers, location } = req.body;

  const userExists = await User.findOne({ $or: [{ email }, { phone }] });
  if (userExists) {
    res.status(400);
    throw new Error('A user with this email or phone already exists');
  }

  // Uploaded documents (via multer) are attached to req.files.
  // IMPORTANT: store only the generated filename, never the absolute disk
  // path - the frontend resolves the actual viewing URL through a protected
  // admin API route (see documentController.js), not a raw file path.
  const landProofUrl = req.files?.landProof?.[0]?.filename || null;
  const idProofUrl = req.files?.idProof?.[0]?.filename || null;

  const user = await User.create({
    name,
    email,
    phone,
    password,
    landSize,
    familyMembers,
    location,
    role: 'farmer',
    documents: { landProofUrl, idProofUrl },
    approvalStatus: 'pending',
    isApproved: false,
  });

  res.status(201).json({
    success: true,
    message: 'Registration successful. Your account is pending admin approval.',
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      approvalStatus: user.approvalStatus,
    },
  });
});

/**
 * @desc    Login (farmer or admin)
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('Your account has been deactivated. Contact admin.');
  }

  if (user.role === 'farmer' && user.approvalStatus === 'pending') {
    return res.status(403).json({
      success: false,
      code: 'ACCOUNT_PENDING',
      message: 'Your account is still pending admin approval',
    });
  }

  if (user.role === 'farmer' && user.approvalStatus === 'rejected') {
    return res.status(403).json({
      success: false,
      code: 'ACCOUNT_REJECTED',
      message: 'Your registration was rejected',
      rejectionReason: user.rejectionReason || 'Not specified',
    });
  }

  res.json({
    success: true,
    token: generateToken(user._id, user.role),
    data: user.toSafeObject(),
  });
});

/**
 * @desc    Get logged-in user's profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

/**
 * @desc    Logout (client discards token; endpoint provided for completeness / token blacklist hook)
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logoutUser = asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = { registerFarmer, loginUser, getMe, logoutUser };
