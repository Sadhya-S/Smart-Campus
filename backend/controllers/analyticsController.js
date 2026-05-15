const User = require('../models/User');
const Club = require('../models/Club');
const Event = require('../models/Event');
const Application = require('../models/Application');

// @desc Get platform overview stats (Super Admin)
const getOverview = async (req, res) => {
  try {
    const [totalUsers, totalClubs, totalEvents, totalApplications, pendingApps] = await Promise.all([
      User.countDocuments(),
      Club.countDocuments(),
      Event.countDocuments(),
      Application.countDocuments(),
      Application.countDocuments({ status: 'pending' }),
    ]);

    const acceptedApps = await Application.countDocuments({ status: 'accepted' });
    const rejectedApps = await Application.countDocuments({ status: 'rejected' });

    const adminCount = await User.countDocuments({ role: { $in: ['admin', 'superadmin'] } });
    const studentCount = await User.countDocuments({ role: 'student' });

    res.json({
      totalUsers,
      totalClubs,
      totalEvents,
      totalApplications,
      pendingApps,
      acceptedApps,
      rejectedApps,
      adminCount,
      studentCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get monthly user registrations for line chart
const getMonthlyGrowth = async (req, res) => {
  try {
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

      const [users, events, applications] = await Promise.all([
        User.countDocuments({ createdAt: { $gte: start, $lt: end } }),
        Event.countDocuments({ createdAt: { $gte: start, $lt: end } }),
        Application.countDocuments({ createdAt: { $gte: start, $lt: end } }),
      ]);

      months.push({
        month: start.toLocaleString('default', { month: 'short' }),
        users,
        events,
        applications,
      });
    }

    res.json(months);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get top clubs by member count
const getTopClubs = async (req, res) => {
  try {
    const clubs = await Club.aggregate([
      { $project: { name: 1, category: 1, memberCount: { $size: '$members' } } },
      { $sort: { memberCount: -1 } },
      { $limit: 8 },
    ]);
    res.json(clubs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get application status breakdown for pie chart
const getApplicationStats = async (req, res) => {
  try {
    const stats = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    res.json(stats.map(s => ({ name: s._id, value: s.count })));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getOverview, getMonthlyGrowth, getTopClubs, getApplicationStats };
