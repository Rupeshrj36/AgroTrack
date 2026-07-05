/**
 * Seed script: populates the database with a sample admin, two farmers,
 * and multi-year crop records so the analytics/charts have data to show.
 * Run with: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Crop = require('../models/Crop');

const seed = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await User.deleteMany({});
  await Crop.deleteMany({});

  console.log('Creating admin...');
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@agrotrack.com',
    phone: '9999999999',
    password: 'admin123',
    role: 'admin',
  });

  console.log('Creating sample farmer...');
  const farmer = await User.create({
    name: 'Ramesh Patil',
    email: 'ramesh@example.com',
    phone: '9876543210',
    password: 'farmer123',
    role: 'farmer',
    landSize: 5.5,
    familyMembers: 4,
    location: { village: 'Wagholi', district: 'Pune', state: 'Maharashtra', pincode: '412207' },
    isApproved: true,
    approvalStatus: 'approved',
    preferredLanguage: 'en',
  });

  console.log('Creating a pending farmer (for testing admin approval flow)...');
  await User.create({
    name: 'Sita Devi',
    email: 'sita@example.com',
    phone: '9123456780',
    password: 'farmer123',
    role: 'farmer',
    landSize: 3,
    familyMembers: 5,
    location: { village: 'Kharadi', district: 'Pune', state: 'Maharashtra', pincode: '412208' },
    isApproved: false,
    approvalStatus: 'pending',
  });

  console.log('Creating dummy crop records...');
  const sampleCrops = [
    {
      farmer: farmer._id, cropName: 'Wheat', season: 'Rabi', year: 2022, landUsed: 2,
      investment: { seeds: 5000, fertilizers: 8000, pesticides: 2000, labor: 10000, irrigation: 4000, machinery: 3000, other: 1000 },
      yieldProduced: { value: 40, unit: 'quintal' }, sellingPricePerUnit: 2100,
    },
    {
      farmer: farmer._id, cropName: 'Soybean', season: 'Kharif', year: 2022, landUsed: 3,
      investment: { seeds: 6000, fertilizers: 7000, pesticides: 3000, labor: 12000, irrigation: 3000, machinery: 2000, other: 1500 },
      yieldProduced: { value: 25, unit: 'quintal' }, sellingPricePerUnit: 4200,
    },
    {
      farmer: farmer._id, cropName: 'Wheat', season: 'Rabi', year: 2023, landUsed: 2.5,
      investment: { seeds: 5500, fertilizers: 8500, pesticides: 2200, labor: 11000, irrigation: 4500, machinery: 3200, other: 1200 },
      yieldProduced: { value: 48, unit: 'quintal' }, sellingPricePerUnit: 2200,
    },
    {
      farmer: farmer._id, cropName: 'Soybean', season: 'Kharif', year: 2023, landUsed: 3,
      investment: { seeds: 6200, fertilizers: 7200, pesticides: 3100, labor: 12500, irrigation: 3200, machinery: 2100, other: 1600 },
      yieldProduced: { value: 22, unit: 'quintal' }, sellingPricePerUnit: 4000,
    },
    {
      farmer: farmer._id, cropName: 'Cotton', season: 'Kharif', year: 2023, landUsed: 1.5,
      investment: { seeds: 4000, fertilizers: 6000, pesticides: 5000, labor: 9000, irrigation: 3500, machinery: 1500, other: 1000 },
      yieldProduced: { value: 10, unit: 'quintal' }, sellingPricePerUnit: 6500,
    },
    {
      farmer: farmer._id, cropName: 'Wheat', season: 'Rabi', year: 2024, landUsed: 3,
      investment: { seeds: 6000, fertilizers: 9000, pesticides: 2500, labor: 12000, irrigation: 5000, machinery: 3500, other: 1300 },
      yieldProduced: { value: 55, unit: 'quintal' }, sellingPricePerUnit: 2250,
    },
    {
      farmer: farmer._id, cropName: 'Soybean', season: 'Kharif', year: 2024, landUsed: 3,
      investment: { seeds: 6500, fertilizers: 7500, pesticides: 3300, labor: 13000, irrigation: 3300, machinery: 2200, other: 1700 },
      yieldProduced: { value: 20, unit: 'quintal' }, sellingPricePerUnit: 3800,
    },
  ];

  await Crop.create(sampleCrops);

  console.log('\nSeed complete!');
  console.log('Admin login: admin@agrotrack.com / admin123');
  console.log('Farmer login: ramesh@example.com / farmer123');
  console.log('Pending farmer (blocked login): sita@example.com / farmer123');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
