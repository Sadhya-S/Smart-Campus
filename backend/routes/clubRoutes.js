const express = require('express');
const router = express.Router();
const { getClubs, getClubById, createClub, updateClub, deleteClub, getMyClub } = require('../controllers/clubController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getClubs);
router.get('/admin/my-club', protect, adminOnly, getMyClub);
router.get('/:id', getClubById);
router.post('/', protect, adminOnly, createClub);
router.put('/:id', protect, adminOnly, updateClub);
router.delete('/:id', protect, adminOnly, deleteClub);

module.exports = router;
