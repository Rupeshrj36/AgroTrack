const express = require('express');
const router = express.Router();

const {
  getAllFarmers,
  getFarmerById,
  getFarmerFullDetails,
  approveFarmer,
  rejectFarmer,
  toggleActive,
  getPlatformStats,
  getProfileChangeRequests,
  approveProfileChange,
  rejectProfileChange,
} = require('../controllers/adminController');
const { getDocument } = require('../controllers/documentController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect, authorizeRoles('admin'));

router.get('/stats', getPlatformStats);
router.get('/farmers', getAllFarmers);
router.get('/farmers/:id', getFarmerById);
router.get('/farmers/:id/details', getFarmerFullDetails);
router.put('/farmers/:id/approve', approveFarmer);
router.put('/farmers/:id/reject', rejectFarmer);
router.put('/farmers/:id/toggle-active', toggleActive);

// Profile edit approval workflow
router.get('/profile-requests', getProfileChangeRequests);
router.put('/profile-requests/:id/approve', approveProfileChange);
router.put('/profile-requests/:id/reject', rejectProfileChange);

// Secure document viewing (admin-only, authenticated)
router.get('/documents/:filename', getDocument);

module.exports = router;
