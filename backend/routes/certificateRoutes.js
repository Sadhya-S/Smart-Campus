const express = require('express');
const router = express.Router();
const { issueCertificate, getMyCertificates, verifyCertificate } = require('../controllers/certificateController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, adminOnly, issueCertificate);
router.get('/my', protect, getMyCertificates);
router.get('/verify/:code', verifyCertificate);

module.exports = router;
