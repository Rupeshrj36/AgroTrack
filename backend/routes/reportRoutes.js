const express = require('express');
const router = express.Router();

const { getSummary, exportPDF } = require('../controllers/reportController');
const { protect, requireApproval } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect, authorizeRoles('farmer'), requireApproval);

router.get('/summary', getSummary);
router.get('/export/pdf', exportPDF);

module.exports = router;
