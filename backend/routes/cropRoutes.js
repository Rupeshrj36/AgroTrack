const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  addCrop,
  getMyCrops,
  getCropById,
  updateCrop,
  deleteCrop,
  getRecommendations,
} = require('../controllers/cropController');
const { protect, requireApproval } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateRequest');

router.use(protect, authorizeRoles('farmer'), requireApproval);

const cropValidation = [
  body('cropName').notEmpty().withMessage('Crop type is required'),
  body('year')
    .isInt({ min: 2000 })
    .withMessage('Valid year is required')
    .custom((value) => Number(value) <= new Date().getFullYear())
    .withMessage(`Year cannot be later than ${new Date().getFullYear()}`),
  body('yieldProduced.value').isFloat({ min: 0 }).withMessage('Yield value is required'),
  body('sellingPricePerUnit').isFloat({ min: 0 }).withMessage('Selling price is required'),
  body('landUsed').optional().isFloat({ min: 0 }).withMessage('Land used must be a positive number'),
];

// Recommendation route must come before /:id to avoid route collision
router.get('/recommendations', getRecommendations);

router.route('/').post(cropValidation, validateRequest, addCrop).get(getMyCrops);

router.route('/:id').get(getCropById).put(cropValidation, validateRequest, updateCrop).delete(deleteCrop);

module.exports = router;
