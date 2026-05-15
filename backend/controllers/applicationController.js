const Application = require('../models/Application');
const Club = require('../models/Club');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { awardPoints } = require('./leaderboardController');

// @desc Apply to club (student)
const applyToClub = async (req, res) => {
  try {
    const { clubId, whyJoin, skills, experience } = req.body;
    const club = await Club.findById(clubId);
    if (!club) return res.status(404).json({ message: 'Club not found' });
    if (!club.isRecruiting) return res.status(400).json({ message: 'Club is not recruiting' });

    const existing = await Application.findOne({ student: req.user._id, club: clubId });
    if (existing) return res.status(400).json({ message: 'You have already applied to this club' });

    if (club.members.includes(req.user._id)) {
      return res.status(400).json({ message: 'You are already a member of this club' });
    }

    const application = await Application.create({
      student: req.user._id, club: clubId,
      whyJoin, skills: skills || '', experience: experience || '',
      portfolioUrl: req.body.portfolioUrl || '',
      cvUrl: req.body.cvUrl || '',
    });

    // Gamification: Award points for applying
    await awardPoints(req.user._id, 10);

    await Notification.create({
      user: club.admin, title: 'New Application',
      message: `${req.user.name} has applied to join ${club.name}`,
      type: 'application', relatedClub: clubId,
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get applications for a club (admin)
const getClubApplications = async (req, res) => {
  try {
    const club = await Club.findById(req.params.clubId);
    if (!club) return res.status(404).json({ message: 'Club not found' });
    if (club.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { status } = req.query;
    let query = { club: req.params.clubId };
    if (status) query.status = status;

    const applications = await Application.find(query)
      .populate('student', 'name email avatar department year studentId')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get student's applications
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate('club', 'name logo category')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update application status (admin)
const updateApplicationStatus = async (req, res) => {
  try {
    const { status, adminRemarks, interviewDate, interviewNotes } = req.body;
    const application = await Application.findById(req.params.id).populate('club');
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (application.club.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    application.status = status;
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();
    if (adminRemarks) application.adminRemarks = adminRemarks;
    if (interviewDate) application.interviewDate = interviewDate;
    if (interviewNotes) application.interviewNotes = interviewNotes;
    await application.save();

    if (status === 'accepted') {
      await Club.findByIdAndUpdate(application.club._id, {
        $addToSet: { members: application.student }
      });
      await User.findByIdAndUpdate(application.student, {
        $addToSet: { joinedClubs: application.club._id }
      });
      // Gamification: Award points for getting accepted
      await awardPoints(application.student, 50);
    }

    let notifTitle = 'Application Update';
    let notifMsg = '';
    if (status === 'accepted') notifMsg = `Your application to ${application.club.name} has been accepted! Welcome aboard!`;
    else if (status === 'rejected') notifMsg = `Your application to ${application.club.name} has been rejected.`;
    else if (status === 'interview') notifMsg = `You've been scheduled for an interview with ${application.club.name}.`;

    if (notifMsg) {
      await Notification.create({
        user: application.student, title: notifTitle,
        message: notifMsg, type: status === 'interview' ? 'interview' : 'application',
        relatedClub: application.club._id,
      });
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { applyToClub, getClubApplications, getMyApplications, updateApplicationStatus };
