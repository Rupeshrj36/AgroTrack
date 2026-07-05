const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Schema
 * Represents both Farmers and Admins (role-based).
 * Farmers require admin approval (isApproved) before they can log in and use the platform.
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      match: [/^[0-9]{10}$/, 'Phone number must be 10 digits'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false, // never return password by default
    },
    role: {
      type: String,
      enum: ['farmer', 'admin'],
      default: 'farmer',
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'hi', 'mr', 'ta', 'te'],
      default: 'en',
    },

    // ---- Farmer-specific profile fields ----
    landSize: {
      type: Number, // in acres
      min: 0,
    },
    familyMembers: {
      type: Number,
      min: 0,
    },
    location: {
      village: { type: String, trim: true },
      taluka: { type: String, trim: true },
      district: { type: String, trim: true },
      state: { type: String, trim: true },
      pincode: { type: String, trim: true },
    },

    // ---- Verification documents ----
    documents: {
      landProofUrl: { type: String, default: null },
      idProofUrl: { type: String, default: null },
    },

    // ---- Admin approval workflow ----
    isApproved: {
      type: Boolean,
      default: function () {
        // Admins are auto-approved; farmers must wait for verification
        return this.role === 'admin';
      },
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    rejectionReason: { type: String, default: null },

    isActive: {
      type: Boolean,
      default: true,
    },

    // ---- Profile edit approval workflow ----
    // Farmers cannot change their personal info directly; edits are staged here
    // until an admin approves or rejects them (see adminController.js).
    pendingProfileChanges: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    profileChangeStatus: {
      type: String,
      enum: ['none', 'pending', 'rejected'],
      default: 'none',
    },
    profileChangeRequestedAt: { type: Date, default: null },
    profileChangeRejectionReason: { type: String, default: null },

  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method to compare passwords during login
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Hide sensitive fields when converting to JSON
userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
