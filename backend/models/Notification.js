const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['application', 'event', 'announcement', 'interview', 'general'], default: 'general' },
  read: { type: Boolean, default: false },
  link: { type: String, default: '' },
  relatedClub: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', default: null },
  relatedEvent: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', default: null },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
