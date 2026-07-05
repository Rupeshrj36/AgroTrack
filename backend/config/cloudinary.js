const cloudinary = require('cloudinary').v2;

// Configure Cloudinary (used for storing land proof / ID proof documents).
// Optional: if credentials are not set, upload routes will gracefully store files locally instead.
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

module.exports = cloudinary;
