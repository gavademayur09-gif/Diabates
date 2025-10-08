const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Patient = require('../models/Patient');
require('dotenv').config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/healthai', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Error connecting to MongoDB:', error.message);
    process.exit(1);
  }
};

const seedUsers = async () => {
  try {
    // Check if users already exist
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      console.log('Users already exist, skipping user seeding...');
      return;
    }

    const users = [
      {
        email: 'admin@healthai.com',
        password: 'admin123',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin'
      },
      {
        email: 'doctor@healthai.com',
        password: 'doctor123',
        firstName: 'Dr. John',
        lastName: 'Smith',
        role: 'doctor'
      },
      {
        email: 'nurse@healthai.com',
        password: 'nurse123',
        firstName: 'Nurse Sarah',
        lastName: 'Johnson',
        role: 'nurse'
      },
      {
        email: 'staff@healthai.com',
        password: 'staff123',
        firstName: 'Staff',
        lastName: 'Member',
        role: 'staff'
      }
    ];

    for (const userData of users) {
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(userData.password, salt);
      
      const user = new User({
        ...userData,
        password: hashedPassword
      });
      
      await user.save();
      console.log(`Created user: ${user.email}`);
    }

    console.log('Users seeded successfully!');
  } catch (error) {
    console.error('Error seeding users:', error);
  }
};

const seedPatients = async () => {
  try {
    // Check if patients already exist
    const existingPatients = await Patient.countDocuments();
    if (existingPatients > 0) {
      console.log('Patients already exist, skipping patient seeding...');
      return;
    }

    // Get a doctor user for assignment
    const doctor = await User.findOne({ role: 'doctor' });
    if (!doctor) {
      console.log('No doctor found, skipping patient seeding...');
      return;
    }

    const patients = [
      {
        patientId: 'P001',
        firstName: 'Alice',
        lastName: 'Johnson',
        dateOfBirth: new Date('1985-03-15'),
        gender: 'female',
        contactInfo: {
          phone: '+1-555-0101',
          email: 'alice.johnson@email.com',
          address: {
            street: '123 Main St',
            city: 'Springfield',
            state: 'IL',
            zipCode: '62701',
            country: 'USA'
          }
        },
        emergencyContact: {
          name: 'Bob Johnson',
          relationship: 'Spouse',
          phone: '+1-555-0102',
          email: 'bob.johnson@email.com'
        },
        medicalHistory: {
          allergies: ['Penicillin'],
          chronicConditions: ['Hypertension'],
          medications: [
            {
              name: 'Lisinopril',
              dosage: '10mg',
              frequency: 'Once daily',
              startDate: new Date('2023-01-01')
            }
          ]
        },
        assignedDoctor: doctor._id,
        status: 'active'
      },
      {
        patientId: 'P002',
        firstName: 'Michael',
        lastName: 'Brown',
        dateOfBirth: new Date('1978-07-22'),
        gender: 'male',
        contactInfo: {
          phone: '+1-555-0201',
          email: 'michael.brown@email.com',
          address: {
            street: '456 Oak Ave',
            city: 'Springfield',
            state: 'IL',
            zipCode: '62702',
            country: 'USA'
          }
        },
        emergencyContact: {
          name: 'Lisa Brown',
          relationship: 'Sister',
          phone: '+1-555-0202',
          email: 'lisa.brown@email.com'
        },
        medicalHistory: {
          allergies: [],
          chronicConditions: ['Diabetes Type 2'],
          medications: [
            {
              name: 'Metformin',
              dosage: '500mg',
              frequency: 'Twice daily',
              startDate: new Date('2022-06-15')
            }
          ]
        },
        assignedDoctor: doctor._id,
        status: 'active'
      },
      {
        patientId: 'P003',
        firstName: 'Emma',
        lastName: 'Davis',
        dateOfBirth: new Date('1992-11-08'),
        gender: 'female',
        contactInfo: {
          phone: '+1-555-0301',
          email: 'emma.davis@email.com',
          address: {
            street: '789 Pine St',
            city: 'Springfield',
            state: 'IL',
            zipCode: '62703',
            country: 'USA'
          }
        },
        emergencyContact: {
          name: 'David Davis',
          relationship: 'Father',
          phone: '+1-555-0302',
          email: 'david.davis@email.com'
        },
        medicalHistory: {
          allergies: ['Latex'],
          chronicConditions: [],
          medications: []
        },
        assignedDoctor: doctor._id,
        status: 'active'
      }
    ];

    for (const patientData of patients) {
      const patient = new Patient(patientData);
      await patient.save();
      console.log(`Created patient: ${patient.patientId} - ${patient.firstName} ${patient.lastName}`);
    }

    console.log('Patients seeded successfully!');
  } catch (error) {
    console.error('Error seeding patients:', error);
  }
};

const runSeeder = async () => {
  try {
    await connectDB();
    await seedUsers();
    await seedPatients();
    console.log('Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

// Run seeder if this file is executed directly
if (require.main === module) {
  runSeeder();
}

module.exports = { runSeeder };
