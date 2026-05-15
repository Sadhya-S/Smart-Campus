const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Club = require('./models/Club');
const Event = require('./models/Event');
const path = require('path');

dotenv.config();

const seedEvents = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB...');

    // 1. Ensure a default Admin user exists
    let admin = await User.findOne({ email: 'admin@smartcampus.com' });
    if (!admin) {
      admin = await User.create({
        name: 'Super Admin',
        email: 'admin@smartcampus.com',
        password: 'password123',
        role: 'admin',
      });
      console.log('Admin user created.');
    }

    // 2. Ensure clubs exist for various categories
    const clubData = [
      { name: 'Tech Innovations Club', category: 'Technical', description: 'Exploring the future of technology.' },
      { name: 'Cultural Harmony', category: 'Cultural', description: 'Celebrating diversity through art and dance.' },
      { name: 'Athletic Warriors', category: 'Sports', description: 'Promoting fitness and sportsmanship.' },
      { name: 'Fine Arts Society', category: 'Art', description: 'A community for creative minds.' },
      { name: 'Literary Circle', category: 'Literary', description: 'For the love of words and wisdom.' },
      { name: 'Social Impact Group', category: 'Social', description: 'Making a difference in the community.' },
    ];

    const clubs = {};
    for (const data of clubData) {
      let club = await Club.findOne({ name: data.name });
      if (!club) {
        club = await Club.create({
          ...data,
          admin: admin._id,
          tags: [data.category.toLowerCase(), 'campus', 'student-led'],
        });
        console.log(`Club created: ${data.name}`);
      }
      clubs[data.category] = club;
    }

    // 3. Create 12+ Events
    const now = new Date();
    const eventData = [
      {
        title: 'CodeQuest Hackathon',
        description: 'A 24-hour hackathon to solve real-world campus problems.',
        club: clubs['Technical']._id,
        category: 'Hackathon',
        date: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        time: '10:00 AM',
        venue: 'Main Auditorium',
        tags: ['coding', 'hackathon', 'tech'],
      },
      {
        title: 'Robotics Workshop',
        description: 'Hands-on workshop on building your first autonomous robot.',
        club: clubs['Technical']._id,
        category: 'Workshop',
        date: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
        time: '02:00 PM',
        venue: 'Lab 101',
        tags: ['robotics', 'workshop', 'hardware'],
      },
      {
        title: 'Spring Cultural Fest',
        description: 'A night of music, dance, and cultural performances.',
        club: clubs['Cultural']._id,
        category: 'Cultural',
        date: new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000),
        time: '06:00 PM',
        venue: 'Open Air Theater',
        tags: ['music', 'dance', 'fest'],
      },
      {
        title: 'Inter-College Football Cup',
        description: 'The biggest football tournament of the semester.',
        club: clubs['Sports']._id,
        category: 'Sports',
        date: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
        time: '04:00 PM',
        venue: 'Main Ground',
        tags: ['football', 'tournament', 'athletics'],
      },
      {
        title: 'Paint & Sip Workshop',
        description: 'Relax and express your creativity on canvas.',
        club: clubs['Art']._id,
        category: 'Workshop',
        date: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        time: '03:00 PM',
        venue: 'Art Studio',
        tags: ['painting', 'creative', 'art'],
      },
      {
        title: 'Debate Championship',
        description: 'Test your logic and persuasion in our annual debate.',
        club: clubs['Literary']._id,
        category: 'Competition',
        date: new Date(now.getTime() + 12 * 24 * 60 * 60 * 1000),
        time: '11:00 AM',
        venue: 'Seminar Hall B',
        tags: ['debate', 'literary', 'speaking'],
      },
      {
        title: 'Blood Donation Camp',
        description: 'Be a hero, save lives. Join our blood donation drive.',
        club: clubs['Social']._id,
        category: 'Other',
        date: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
        time: '09:00 AM',
        venue: 'Campus Clinic',
        tags: ['social', 'health', 'donation'],
      },
      {
        title: 'AI Ethics Seminar',
        description: 'Discussing the future of AI and its societal impacts.',
        club: clubs['Technical']._id,
        category: 'Seminar',
        date: new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000),
        time: '10:00 AM',
        venue: 'Conference Room 1',
        tags: ['ai', 'ethics', 'tech'],
      },
      {
        title: 'Photography Masterclass',
        description: 'Learn the secrets of professional photography.',
        club: clubs['Art']._id,
        category: 'Workshop',
        date: new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000),
        time: '05:00 PM',
        venue: 'Media Center',
        tags: ['photography', 'art', 'skill'],
      },
      {
        title: 'Chess Tournament',
        description: 'Show your strategic prowess in the campus chess open.',
        club: clubs['Sports']._id,
        category: 'Competition',
        date: new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000),
        time: '11:00 AM',
        venue: 'Student Lounge',
        tags: ['chess', 'strategy', 'sports'],
      },
      {
        title: 'Poetry Slam Night',
        description: 'A platform for poets to share their original works.',
        club: clubs['Literary']._id,
        category: 'Cultural',
        date: new Date(now.getTime() + 18 * 24 * 60 * 60 * 1000),
        time: '07:00 PM',
        venue: 'Campus Cafe',
        tags: ['poetry', 'literary', 'performance'],
      },
      {
        title: 'Web Dev Bootcamp',
        description: 'Intensive 2-day workshop on modern web technologies.',
        club: clubs['Technical']._id,
        category: 'Workshop',
        date: new Date(now.getTime() + 22 * 24 * 60 * 60 * 1000),
        time: '09:00 AM',
        venue: 'IT Block - Room 302',
        tags: ['webdev', 'workshop', 'coding'],
      },
      {
        title: 'Annual Sports Meet',
        description: 'A day filled with track and field events.',
        club: clubs['Sports']._id,
        category: 'Sports',
        date: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
        time: '08:00 AM',
        venue: 'Sports Stadium',
        tags: ['athletics', 'sports', 'meet'],
      }
    ];

    for (const data of eventData) {
      const existing = await Event.findOne({ title: data.title });
      if (!existing) {
        await Event.create({
          ...data,
          organizer: admin._id,
          maxAttendees: 100,
        });
        console.log(`Event created: ${data.title}`);
      }
    }

    console.log('Seeding completed successfully.');
    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedEvents();
