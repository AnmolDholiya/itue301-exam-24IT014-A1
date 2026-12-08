const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

dotenv.config({ path: path.join(__dirname, '.env') });

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    const hashedPassword = await bcrypt.hash('Password123', 10);

    // 1. Seed Demo Patient
    let patientUser = await User.findOne({ email: 'patient@medislot.com' });
    if (!patientUser) {
      patientUser = await User.create({
        name: 'Anmol Dholiya',
        email: 'patient@medislot.com',
        password: hashedPassword,
        phone: '9876543210',
        role: 'patient',
      });
      console.log('Seeded patient: patient@medislot.com');
    }

    // 2. Seed Demo Doctor User
    let doctorUser = await User.findOne({ email: 'doctor@medislot.com' });
    if (!doctorUser) {
      doctorUser = await User.create({
        name: 'Dr. Aarav Sharma',
        email: 'doctor@medislot.com',
        password: hashedPassword,
        phone: '9876543211',
        role: 'doctor',
      });
      console.log('Seeded doctor user: doctor@medislot.com');
    }

    // 2.5. Seed Demo Admin User
    let adminUser = await User.findOne({ email: 'admin@medislot.com' });
    if (!adminUser) {
      adminUser = await User.create({
        name: 'MediSlot Admin',
        email: 'admin@medislot.com',
        password: hashedPassword,
        phone: '9876543212',
        role: 'admin',
      });
      console.log('Seeded admin user: admin@medislot.com');
    }

    // 3. Seed Doctors (different specializations, fees 100-5000, at least one unavailable)
    const doctorsList = [
      {
        user: doctorUser._id,
        name: 'Dr. Aarav Sharma',
        specialization: 'General Physician',
        consultationFee: 500,
        isAvailable: true,
      },
      {
        name: 'Dr. Priya Patel',
        specialization: 'Dermatologist',
        consultationFee: 700,
        isAvailable: true,
      },
      {
        name: 'Dr. Rohan Mehta',
        specialization: 'Pediatrician',
        consultationFee: 650,
        isAvailable: true,
      },
      {
        name: 'Dr. Kavita Nair',
        specialization: 'Cardiologist',
        consultationFee: 1200,
        isAvailable: false,
      },
    ];

    for (const docData of doctorsList) {
      const exists = await Doctor.findOne({ name: docData.name });
      if (!exists) {
        await Doctor.create(docData);
        console.log(`Seeded doctor: ${docData.name}`);
      }
    }

    console.log('Database seeding complete.');
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedData();
