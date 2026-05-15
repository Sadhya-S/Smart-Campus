const User = require('../models/User');
const Application = require('../models/Application');

// Badge definitions
const BADGES = {
  EVENT_MASTER: { id: 'event_master', name: 'Event Master', icon: '🎯', description: 'Attended 5+ events', color: 'text-blue-500' },
  LEADERSHIP_STAR: { id: 'leadership_star', name: 'Leadership Star', icon: '⭐', description: 'Club admin', color: 'text-amber-500' },
  JOINER: { id: 'joiner', name: 'Campus Explorer', icon: '🌐', description: 'Joined first club', color: 'text-emerald-500' },
  TOP_APPLICANT: { id: 'top_applicant', name: 'Go-Getter', icon: '🚀', description: 'Applied to 3+ clubs', color: 'text-purple-500' },
  ACTIVE_MEMBER: { id: 'active_member', name: 'Active Member', icon: '💎', description: 'In 3+ clubs', color: 'text-cyan-500' },
};

// @desc Get leaderboard
const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({ role: 'student' })
      .select('name email department avatar points badges joinedClubs registeredEvents')
      .populate('joinedClubs', 'name')
      .sort({ points: -1 })
      .limit(50);
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Compute and award badges for a user
const computeBadges = async (userId) => {
  const user = await User.findById(userId).populate('joinedClubs registeredEvents');
  if (!user) return;

  const earnedBadges = [];
  const apps = await Application.countDocuments({ student: userId });

  if ((user.registeredEvents?.length || 0) >= 5) earnedBadges.push(BADGES.EVENT_MASTER.id);
  if (user.role === 'admin' || user.role === 'superadmin') earnedBadges.push(BADGES.LEADERSHIP_STAR.id);
  if ((user.joinedClubs?.length || 0) >= 1) earnedBadges.push(BADGES.JOINER.id);
  if (apps >= 3) earnedBadges.push(BADGES.TOP_APPLICANT.id);
  if ((user.joinedClubs?.length || 0) >= 3) earnedBadges.push(BADGES.ACTIVE_MEMBER.id);

  user.badges = earnedBadges;
  await user.save();
};

// @desc Award points to a user (called after actions)
const awardPoints = async (userId, points) => {
  await User.findByIdAndUpdate(userId, { $inc: { points } });
  await computeBadges(userId);
};

// @desc Get student's own stats
const getMyStats = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('name points badges joinedClubs registeredEvents')
      .populate('joinedClubs', 'name');

    const rank = await User.countDocuments({ points: { $gt: user.points || 0 }, role: 'student' });
    const apps = await Application.countDocuments({ student: req.user._id });

    res.json({
      user,
      rank: rank + 1,
      totalApplications: apps,
      badges: user.badges || [],
      allBadges: BADGES,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getLeaderboard, getMyStats, awardPoints, computeBadges, BADGES };
