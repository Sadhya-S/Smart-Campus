const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Club = require('./models/Club');
const Event = require('./models/Event');
const Application = require('./models/Application');

dotenv.config();

const clearData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Club.deleteMany({});
    console.log('Cleared all Clubs');

    await Event.deleteMany({});
    console.log('Cleared all Events');

    await Application.deleteMany({});
    console.log('Cleared all Applications');

    console.log('Data cleared successfully!');
    process.exit();
  } catch (error) {
    console.error('Failed to clear data:', error);
    process.exit(1);
  }
};

clearData();
