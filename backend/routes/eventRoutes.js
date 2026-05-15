const express = require('express');
const router = express.Router();
const { createEvent, getEvents, getEventById, registerForEvent, updateEvent, deleteEvent, getEventsByClub } = require('../controllers/eventController');
const { protect, adminOnly, studentOnly } = require('../middleware/auth');

router.get('/', getEvents);
router.get('/:id', getEventById);
router.get('/club/:clubId', getEventsByClub);
router.post('/', protect, adminOnly, createEvent);
router.put('/:id', protect, adminOnly, updateEvent);
router.delete('/:id', protect, adminOnly, deleteEvent);
router.post('/:id/register', protect, studentOnly, registerForEvent);

module.exports = router;
