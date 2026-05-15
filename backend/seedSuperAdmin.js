const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedSuperAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const superAdminEmail = 'superadmin@smartcampus.com';
    const existing = await User.findOne({ email: superAdminEmail });

    if (existing) {
      existing.role = 'superadmin';
      await existing.save();
      console.log('Existing user promoted to Super Admin');
    } else {
      await User.create({
        name: 'Main Campus Admin',
        email: superAdminEmail,
        password: 'superpassword123',
        role: 'superadmin',
        department: 'Administration'
      });
      console.log('Super Admin created successfully');
    }

    process.exit();
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedSuperAdmin();
