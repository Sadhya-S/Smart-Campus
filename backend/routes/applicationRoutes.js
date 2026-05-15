const express = require('express');
const router = express.Router();
const { applyToClub, getClubApplications, getMyApplications, updateApplicationStatus } = require('../controllers/applicationController');
const { protect, adminOnly, studentOnly } = require('../middleware/auth');

router.post('/', protect, studentOnly, applyToClub);
router.get('/my-applications', protect, studentOnly, getMyApplications);
router.get('/club/:clubId', protect, adminOnly, getClubApplications);
router.put('/:id', protect, adminOnly, updateApplicationStatus);

module.exports = router;
