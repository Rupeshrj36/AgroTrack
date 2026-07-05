const express = require('express');
const router = express.Router();

const { getProfile, updateProfile } = require('../controllers/farmerController');
const { protect, requireApproval } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect, authorizeRoles('farmer'), requireApproval);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);

module.exports = router;
