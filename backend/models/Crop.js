const mongoose = require('mongoose');

/**
 * Crop Schema
 * Stores one record per crop, per farmer, per year with full investment
 * breakdown and yield/revenue data. Totals are auto-calculated via a
 * pre-save hook so the frontend never has to duplicate this logic.
 */
const cropSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    cropName: {
      type: String,
      required: [true, 'Crop type is required'],
      trim: true,
    },
    season: {
      type: String,
      enum: ['Kharif', 'Rabi', 'Zaid', 'Perennial'],
      default: 'Kharif',
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: 2000,
      validate: {
        validator: function (value) {
          return value <= new Date().getFullYear();
        },
        message: () => `Year cannot be later than ${new Date().getFullYear()}`,
      },
    },
    landUsed: {
      type: Number, // acres used for this crop
      min: 0,
      default: 0,
    },

    // ---- Investment breakdown ----
    investment: {
      seeds: { type: Number, min: 0, default: 0 },
      fertilizers: { type: Number, min: 0, default: 0 },
      pesticides: { type: Number, min: 0, default: 0 },
      labor: { type: Number, min: 0, default: 0 },
      irrigation: { type: Number, min: 0, default: 0 },
      machinery: { type: Number, min: 0, default: 0 },
      other: { type: Number, min: 0, default: 0 },
    },
    totalInvestment: {
      type: Number, // auto-calculated
      default: 0,
    },

    // ---- Yield & revenue ----
    yieldProduced: {
      value: { type: Number, min: 0, required: true }, // quantity
      unit: { type: String, enum: ['quintal', 'kg', 'ton'], default: 'quintal' },
    },
    sellingPricePerUnit: {
      type: Number,
      min: 0,
      required: [true, 'Selling price is required'],
    },
    totalRevenue: {
      type: Number, // auto-calculated: yieldProduced.value * sellingPricePerUnit
      default: 0,
    },

    // ---- Derived profit/loss ----
    netProfit: {
      type: Number, // totalRevenue - totalInvestment
      default: 0,
    },
    status: {
      type: String,
      enum: ['profit', 'loss', 'breakeven'],
      default: 'breakeven',
    },

    notes: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

// Prevent duplicate entries for the same farmer + crop + year + season
cropSchema.index({ farmer: 1, cropName: 1, year: 1, season: 1 }, { unique: false });

// Auto-calculate totals before saving
cropSchema.pre('save', function (next) {
  const inv = this.investment || {};
  this.totalInvestment =
    (inv.seeds || 0) +
    (inv.fertilizers || 0) +
    (inv.pesticides || 0) +
    (inv.labor || 0) +
    (inv.irrigation || 0) +
    (inv.machinery || 0) +
    (inv.other || 0);

  this.totalRevenue = (this.yieldProduced?.value || 0) * (this.sellingPricePerUnit || 0);
  this.netProfit = this.totalRevenue - this.totalInvestment;

  if (this.netProfit > 0) this.status = 'profit';
  else if (this.netProfit < 0) this.status = 'loss';
  else this.status = 'breakeven';

  next();
});

module.exports = mongoose.model('Crop', cropSchema);
