const Club = require('../models/Club');
const Event = require('../models/Event');
const User = require('../models/User');

// @desc Get personalized recommendations for student
const getRecommendations = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('joinedClubs');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const joinedClubIds = user.joinedClubs.map(c => c._id.toString());
    const userCategories = [...new Set(user.joinedClubs.map(c => c.category))];

    // 1. Club Recommendations
    let recommendedClubs = await Club.find({
      _id: { $nin: joinedClubIds },
      isRecruiting: true
    }).limit(10);

    // Scoring logic
    recommendedClubs = recommendedClubs.map(club => {
      let score = 0;
      // Match category
      if (userCategories.includes(club.category)) score += 30;
      // Match department (if club name contains department name)
      if (user.department && club.name.toLowerCase().includes(user.department.toLowerCase())) score += 50;
      // Popularity bonus
      score += (club.memberCount || 0) / 10;
      
      return { ...club._doc, score };
    }).sort((a, b) => b.score - a.score).slice(0, 4);

    // 2. Event Recommendations
    let recommendedEvents = await Event.find({
      date: { $gte: new Date() },
      registeredUsers: { $ne: req.user._id }
    }).populate('club', 'name logo category').limit(15);

    recommendedEvents = recommendedEvents.map(event => {
      let score = 0;
      // Category match
      if (userCategories.includes(event.category)) score += 30;
      // Organizer club match
      if (joinedClubIds.includes(event.club?._id?.toString())) score += 40;
      
      return { ...event._doc, score };
    }).sort((a, b) => b.score - a.score).slice(0, 4);

    res.json({
      clubs: recommendedClubs,
      events: recommendedEvents
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getRecommendations };
