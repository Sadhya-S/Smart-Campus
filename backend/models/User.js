const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['student', 'admin', 'superadmin'], default: 'student' },
  adminRequest: { type: Boolean, default: false },
  adminRequestReason: { type: String, default: '' },
  university: { type: String, default: 'Chitkara University', required: true },
  avatar: { type: String, default: '' },
  studentId: { type: String, default: '' },
  department: { type: String, default: '' },
  year: { type: String, default: '' },
  bio: { type: String, default: '' },
  phone: { type: String, default: '' },
  joinedClubs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Club' }],
  registeredEvents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
  managedClub: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', default: null },
  points: { type: Number, default: 0 },
  badges: [{ type: String }],
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
