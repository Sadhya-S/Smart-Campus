const express = require('express');
const router = express.Router();
const { createPost, getFeed, toggleLike, addComment } = require('../controllers/postController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getFeed);
router.post('/', protect, createPost);
router.post('/:id/like', protect, toggleLike);
router.post('/:id/comment', protect, addComment);

module.exports = router;
