const Event = require('../models/Event');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Club = require('../models/Club');
const { awardPoints } = require('./leaderboardController');

// @desc Create event (admin only)
const createEvent = async (req, res) => {
  try {
    const { title, description, date, endDate, time, venue, category, maxAttendees, tags, requirements, contactEmail, club } = req.body;
    const clubDoc = await Club.findById(club);
    if (!clubDoc) return res.status(404).json({ message: 'Club not found' });
    if (clubDoc.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const event = await Event.create({
      title, description, club, organizer: req.user._id,
      university: req.user.university,
      date, endDate, time, venue, category: category || 'Other',
      maxAttendees: maxAttendees || 100, tags: tags || [],
      requirements: requirements || '', contactEmail: contactEmail || '',
    });
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get all events
const getEvents = async (req, res) => {
  try {
    const { category, search, upcoming } = req.query;
    let query = {};
    if (category && category !== 'All') query.category = category;
    if (search) query.title = { $regex: search, $options: 'i' };
    if (upcoming === 'true') query.date = { $gte: new Date() };

    // Multi-tenancy filter
    if (req.user && req.user.role !== 'superadmin') {
      query.university = req.user.university;
    }

    const events = await Event.find(query)
      .populate('club', 'name logo')
      .populate('organizer', 'name')
      .sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get single event
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('club', 'name logo description')
      .populate('organizer', 'name email')
      .populate('registeredUsers', 'name email department');
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Register for event (student)
const registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (!event.isOpen) return res.status(400).json({ message: 'Registration is closed' });
    if (event.registeredUsers.includes(req.user._id)) {
      return res.status(400).json({ message: 'Already registered for this event' });
    }
    if (event.registeredUsers.length >= event.maxAttendees) {
      return res.status(400).json({ message: 'Event is full' });
    }

    event.registeredUsers.push(req.user._id);
    await event.save();

    await User.findByIdAndUpdate(req.user._id, { $addToSet: { registeredEvents: event._id } });

    // Gamification: Award points for registering for an event
    await awardPoints(req.user._id, 20);

    await Notification.create({
      user: req.user._id,
      title: 'Event Registration Confirmed',
      message: `You have successfully registered for "${event.title}"`,
      type: 'event',
      relatedEvent: event._id,
    });

    res.json({ message: 'Successfully registered for event' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update event
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete event
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get events by club
const getEventsByClub = async (req, res) => {
  try {
    const events = await Event.find({ club: req.params.clubId })
      .populate('club', 'name logo')
      .sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createEvent, getEvents, getEventById, registerForEvent, updateEvent, deleteEvent, getEventsByClub };
