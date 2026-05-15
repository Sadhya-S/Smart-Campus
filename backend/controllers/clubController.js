const Club = require('../models/Club');
const User = require('../models/User');

// @desc Get all clubs
// @route GET /api/clubs
const getClubs = async (req, res) => {
  try {
    const { category, search, recruiting } = req.query;
    let query = {};
    if (category && category !== 'All') query.category = category;
    if (recruiting === 'true') query.isRecruiting = true;
    if (search) query.name = { $regex: search, $options: 'i' };

    // Multi-tenancy filter
    if (req.user && req.user.role !== 'superadmin') {
      query.university = req.user.university;
    }

    const clubs = await Club.find(query)
      .populate('admin', 'name email')
      .sort({ createdAt: -1 });
    res.json(clubs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get single club
// @route GET /api/clubs/:id
const getClubById = async (req, res) => {
  try {
    const club = await Club.findById(req.params.id)
      .populate('admin', 'name email avatar')
      .populate('members', 'name email avatar department');
    if (!club) return res.status(404).json({ message: 'Club not found' });
    res.json(club);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Create club (admin only)
// @route POST /api/clubs
const createClub = async (req, res) => {
  try {
    const { name, description, category, tags, venue, meetingSchedule, contactEmail, maxMembers } = req.body;

    const existingClub = await Club.findOne({ admin: req.user._id });
    if (existingClub) {
      return res.status(400).json({ message: 'You already manage a club' });
    }

    const club = await Club.create({
      name,
      description,
      category,
      university: req.user.university,
      admin: req.user._id,
      tags: tags || [],
      venue: venue || '',
      meetingSchedule: meetingSchedule || '',
      contactEmail: contactEmail || req.user.email,
      maxMembers: maxMembers || 100,
    });

    await User.findByIdAndUpdate(req.user._id, { managedClub: club._id });
    res.status(201).json(club);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update club
// @route PUT /api/clubs/:id
const updateClub = async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ message: 'Club not found' });
    if (club.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updated = await Club.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete club
// @route DELETE /api/clubs/:id
const deleteClub = async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ message: 'Club not found' });
    if (club.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Club.findByIdAndDelete(req.params.id);
    await User.findByIdAndUpdate(req.user._id, { managedClub: null });
    res.json({ message: 'Club deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get admin's club
// @route GET /api/clubs/admin/my-club
const getMyClub = async (req, res) => {
  try {
    const club = await Club.findOne({ admin: req.user._id })
      .populate('members', 'name email avatar department year');
    if (!club) return res.status(404).json({ message: 'You have not created a club yet' });
    res.json(club);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getClubs, getClubById, createClub, updateClub, deleteClub, getMyClub };
