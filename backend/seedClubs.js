const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Club = require('./models/Club');

dotenv.config();

const genres = [
  {
    category: 'Technical',
    clubs: [
      'Coding Club', 'AI Research', 'Robotics Society', 'Web Devs', 'Cyber Security', 'Blockchain Hub', 'Data Science Lab'
    ]
  },
  {
    category: 'Cultural',
    clubs: [
      'Dance Fusion', 'Drama Troupe', 'Traditional Arts', 'Global Cuisine', 'Heritage Club', 'Fashion Society', 'Street Theater'
    ]
  },
  {
    category: 'Sports',
    clubs: [
      'Football Club', 'Cricket League', 'Basketball Team', 'Badminton Stars', 'Swimming Club', 'Table Tennis Pro', 'Athletics Squad'
    ]
  },
  {
    category: 'Literary',
    clubs: [
      'Book Worms', 'Poetry Society', 'Debate Club', 'Creative Writing', 'Journalism Cell', 'Quiz Masters', 'Public Speaking'
    ]
  },
  {
    category: 'Social',
    clubs: [
      'NSS Unit', 'Rotaract Club', 'Blood Donors', 'Environmentalists', 'Education for All', 'Women Empowerment', 'Animal Welfare'
    ]
  },
  {
    category: 'Science',
    clubs: [
      'Physics Hub', 'Chemistry Wizards', 'Bio-Tech Innovators', 'Astronomy Club', 'Math Society', 'Space Research', 'Electronics Lab'
    ]
  },
  {
    category: 'Art',
    clubs: [
      'Canvas Painters', 'Sculpture Studio', 'Digital Art', 'Craft Creators', 'Photography Hub', 'Calligraphy Club', 'Pottery Workshop'
    ]
  },
  {
    category: 'Music',
    clubs: [
      'Rock Band', 'Classical Melodies', 'Jazz Club', 'Beatboxers', 'Choir Group', 'Instrumentalists', 'Electronic Music Producers'
    ]
  },
  {
    category: 'Media',
    clubs: [
      'News Network', 'Film Making', 'Radio Station', 'Social Media Team', 'Graphic Design Hub', 'Content Creators', 'PR Cell'
    ]
  },
  {
    category: 'Gaming',
    clubs: [
      'E-Sports Elite', 'Board Game Club', 'Game Devs', 'VR Explorers', 'Retro Gamers', 'Strategy Masters', 'Mobile Gaming Hub'
    ]
  }
];

const seedClubs = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB...');

    let admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      admin = await User.create({
        name: 'Admin User',
        email: 'admin@smartcampus.com',
        password: 'password123',
        role: 'admin'
      });
    }

    for (const genre of genres) {
      for (const clubName of genre.clubs) {
        const existing = await Club.findOne({ name: clubName });
        if (!existing) {
          await Club.create({
            name: clubName,
            category: genre.category,
            description: `${clubName} is a community for enthusiasts in the ${genre.category} field.`,
            admin: admin._id,
            isRecruiting: true,
            maxMembers: 100,
            tags: [genre.category.toLowerCase(), 'campus', 'community']
          });
          console.log(`Club created: ${clubName} (${genre.category})`);
        }
      }
    }

    console.log('Seeding of 70 clubs completed.');
    process.exit();
  } catch (error) {
    console.error('Error seeding clubs:', error);
    process.exit(1);
  }
};

seedClubs();
