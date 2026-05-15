const express = require('express');
const router = express.Router();
const { getOverview, getMonthlyGrowth, getTopClubs, getApplicationStats } = require('../controllers/analyticsController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/overview', protect, adminOnly, getOverview);
router.get('/monthly', protect, adminOnly, getMonthlyGrowth);
router.get('/top-clubs', protect, adminOnly, getTopClubs);
router.get('/applications', protect, adminOnly, getApplicationStats);

module.exports = router;
