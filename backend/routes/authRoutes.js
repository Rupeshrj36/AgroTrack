const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const { registerFarmer, loginUser, getMe, logoutUser } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const validateRequest = require('../middleware/validateRequest');

// POST /api/auth/register - multipart form with landProof & idProof files
router.post(
  '/register',
  upload.fields([{ name: 'landProof', maxCount: 1 }, { name: 'idProof', maxCount: 1 }]),
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('phone').matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validateRequest,
  registerFarmer
);

router.post(
  '/login',
  [body('email').isEmail(), body('password').notEmpty()],
  validateRequest,
  loginUser
);

router.get('/me', protect, getMe);
router.post('/logout', protect, logoutUser);

module.exports = router;
