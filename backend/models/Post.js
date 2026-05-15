const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  club: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
  university: { type: String, default: 'Chitkara University', required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  image: { type: String, default: '' },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }],
  type: { type: String, enum: ['announcement', 'achievement', 'shoutout', 'general'], default: 'general' }
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);
