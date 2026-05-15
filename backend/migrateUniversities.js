const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Club = require('./models/Club');
const Event = require('./models/Event');
const Post = require('./models/Post');

dotenv.config();

const migrate = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const updateQuery = { university: 'Chitkara University' };

    await User.updateMany({ university: { $exists: false } }, updateQuery);
    console.log('Migrated Users');

    await Club.updateMany({ university: { $exists: false } }, updateQuery);
    console.log('Migrated Clubs');

    await Event.updateMany({ university: { $exists: false } }, updateQuery);
    console.log('Migrated Events');

    await Post.updateMany({ university: { $exists: false } }, updateQuery);
    console.log('Migrated Posts');

    console.log('Migration complete!');
    process.exit();
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

migrate();
