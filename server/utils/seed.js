const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');
const Hospital = require('../models/Hospital');
const Department = require('../models/Department');
const Doctor = require('../models/Doctor');
const Queue = require('../models/Queue');
const Notification = require('../models/Notification');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const getTodayString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getFutureDateString = (daysAhead) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const seedDatabaseInternal = async () => {
  // Clear existing data
  await User.deleteMany({});
  await Hospital.deleteMany({});
  await Department.deleteMany({});
  await Doctor.deleteMany({});
  await Queue.deleteMany({});
  await Notification.deleteMany({});
  console.log('[Seed Script]: Cleared old database collections');

  // 1. Create System Users
  const adminUser = await User.create({
    name: 'System Admin',
    email: 'admin@queueless.com',
    phone: '9876543210',
    password: 'password123',
    role: 'admin',
  });

  const receptionUser = await User.create({
    name: 'Main Reception Desk',
    email: 'reception@queueless.com',
    phone: '9876543211',
    password: 'password123',
    role: 'receptionist',
  });

  // 2. Create Hospitals across Localities
  const hospital1 = await Hospital.create({
    name: 'Apollo Clinic – Anandapuram',
    locality: 'Anandapuram',
    address: 'Plot 42, Main Road, Anandapuram, Visakhapatnam',
    departments: ['Cardiology', 'General Medicine', 'Dermatology', 'ENT', 'Orthopedics'],
    phone: '0891-2700100',
    openTime: '08:00 AM',
    closeTime: '09:00 PM',
    isActive: true,
  });

  const hospital2 = await Hospital.create({
    name: 'Sri Sai Multispeciality Hospital',
    locality: 'Anandapuram',
    address: 'Near Bus Complex, Anandapuram',
    departments: ['Pediatrics', 'General Medicine', 'Gynecology', 'ENT'],
    phone: '0891-2700200',
    openTime: '08:30 AM',
    closeTime: '08:30 PM',
    isActive: true,
  });

  const hospital3 = await Hospital.create({
    name: 'Care Health Clinic – Madhurawada',
    locality: 'Madhurawada',
    address: 'IT SEZ Road, Madhurawada',
    departments: ['General Medicine', 'Cardiology', 'Neurology', 'Orthopedics'],
    phone: '0891-2800300',
    openTime: '09:00 AM',
    closeTime: '09:00 PM',
    isActive: true,
  });

  const hospital4 = await Hospital.create({
    name: 'Sunrise Hospital – MVP Colony',
    locality: 'MVP Colony',
    address: 'Sector 4, MVP Colony, Visakhapatnam',
    departments: ['Dermatology', 'Gastroenterology', 'Pediatrics', 'Ophthalmology', 'Cardiology'],
    phone: '0891-2900400',
    openTime: '08:00 AM',
    closeTime: '10:00 PM',
    isActive: true,
  });

  const hospital5 = await Hospital.create({
    name: 'MaxCare Hospital – Gajuwaka',
    locality: 'Gajuwaka',
    address: 'High School Road, Gajuwaka',
    departments: ['Orthopedics', 'General Surgery', 'Urology', 'Pulmonology', 'General Medicine'],
    phone: '0891-2500500',
    openTime: '08:00 AM',
    closeTime: '09:00 PM',
    isActive: true,
  });

  // 3. Create Doctor Users & Profiles (15+ Doctors)
  const doctorData = [
    // Apollo Clinic - Anandapuram
    {
      user: { name: 'Dr. Suresh Kumar', email: 'dr.kumar@queueless.com', phone: '9876543212' },
      profile: { hospitalId: hospital1._id, specialization: 'Cardiologist', department: 'Cardiology', experience: 14, roomNumber: 'Room 101 (Block A)', averageConsultationTime: 10 }
    },
    {
      user: { name: 'Dr. Ravi Kumar', email: 'dr.ravikumar@queueless.com', phone: '9876543216' },
      profile: { hospitalId: hospital1._id, specialization: 'General Physician', department: 'General Medicine', experience: 10, roomNumber: 'Room 102 (Block A)', averageConsultationTime: 8 }
    },
    {
      user: { name: 'Dr. Priya Sharma', email: 'dr.priyasharma@queueless.com', phone: '9876543217' },
      profile: { hospitalId: hospital1._id, specialization: 'Dermatologist', department: 'Dermatology', experience: 8, roomNumber: 'Room 103 (Block A)', averageConsultationTime: 12 }
    },
    {
      user: { name: 'Dr. K. Srinivas', email: 'dr.srinivas@queueless.com', phone: '9876543218' },
      profile: { hospitalId: hospital1._id, specialization: 'ENT Specialist', department: 'ENT', experience: 11, roomNumber: 'Room 104 (Block A)', averageConsultationTime: 10 }
    },
    // Sri Sai Multispeciality Hospital - Anandapuram
    {
      user: { name: 'Dr. Rajesh Verma', email: 'dr.verma@queueless.com', phone: '9876543214' },
      profile: { hospitalId: hospital2._id, specialization: 'Pediatrician', department: 'Pediatrics', experience: 12, roomNumber: 'Room 201', averageConsultationTime: 10 }
    },
    {
      user: { name: 'Dr. Lakshmi Devi', email: 'dr.lakshmi@queueless.com', phone: '9876543219' },
      profile: { hospitalId: hospital2._id, specialization: 'Gynecologist', department: 'Gynecology', experience: 15, roomNumber: 'Room 202', averageConsultationTime: 15 }
    },
    // Care Health Clinic - Madhurawada
    {
      user: { name: 'Dr. Ananya Sharma', email: 'dr.sharma@queueless.com', phone: '9876543213' },
      profile: { hospitalId: hospital3._id, specialization: 'General Physician', department: 'General Medicine', experience: 9, roomNumber: 'Room 301', averageConsultationTime: 8 }
    },
    {
      user: { name: 'Dr. M. V. Rao', email: 'dr.mvrao@queueless.com', phone: '9876543220' },
      profile: { hospitalId: hospital3._id, specialization: 'Neurologist', department: 'Neurology', experience: 18, roomNumber: 'Room 302', averageConsultationTime: 15 }
    },
    {
      user: { name: 'Dr. Vikram Reddy', email: 'dr.reddy@queueless.com', phone: '9876543215' },
      profile: { hospitalId: hospital3._id, specialization: 'Orthopedic Surgeon', department: 'Orthopedics', experience: 16, roomNumber: 'Room 303', averageConsultationTime: 12 }
    },
    // Sunrise Hospital - MVP Colony
    {
      user: { name: 'Dr. S. K. Naidu', email: 'dr.sknaidu@queueless.com', phone: '9876543221' },
      profile: { hospitalId: hospital4._id, specialization: 'Gastroenterologist', department: 'Gastroenterology', experience: 13, roomNumber: 'Room 401', averageConsultationTime: 10 }
    },
    {
      user: { name: 'Dr. Neha Gupta', email: 'dr.nehagupta@queueless.com', phone: '9876543222' },
      profile: { hospitalId: hospital4._id, specialization: 'Ophthalmologist', department: 'Ophthalmology', experience: 7, roomNumber: 'Room 402', averageConsultationTime: 10 }
    },
    {
      user: { name: 'Dr. Ramesh Babu', email: 'dr.rameshbabu@queueless.com', phone: '9876543223' },
      profile: { hospitalId: hospital4._id, specialization: 'Cardiologist', department: 'Cardiology', experience: 20, roomNumber: 'Room 403', averageConsultationTime: 12 }
    },
    // MaxCare Hospital - Gajuwaka
    {
      user: { name: 'Dr. P. Satyanarayana', email: 'dr.satya@queueless.com', phone: '9876543224' },
      profile: { hospitalId: hospital5._id, specialization: 'Orthopedic Specialist', department: 'Orthopedics', experience: 17, roomNumber: 'Room 501', averageConsultationTime: 15 }
    },
    {
      user: { name: 'Dr. B. Venkat', email: 'dr.venkat@queueless.com', phone: '9876543225' },
      profile: { hospitalId: hospital5._id, specialization: 'General Surgeon', department: 'General Surgery', experience: 14, roomNumber: 'Room 502', averageConsultationTime: 15 }
    },
    {
      user: { name: 'Dr. K. Anitha', email: 'dr.anitha@queueless.com', phone: '9876543226' },
      profile: { hospitalId: hospital5._id, specialization: 'Pulmonologist', department: 'Pulmonology', experience: 11, roomNumber: 'Room 503', averageConsultationTime: 10 }
    },
  ];

  const doctorDocs = [];
  for (const d of doctorData) {
    const userDoc = await User.create({
      ...d.user,
      password: 'password123',
      role: 'doctor',
    });
    const profileDoc = await Doctor.create({
      userId: userDoc._id,
      name: d.user.name,
      ...d.profile,
      available: true,
    });
    doctorDocs.push(profileDoc);
  }

  // 4. Create Sample Patients
  const patient1 = await User.create({
    name: 'Narendra Kumar',
    email: 'narendra@gmail.com',
    phone: '9123456780',
    password: 'password123',
    role: 'patient',
  });

  const patient2 = await User.create({
    name: 'Ravi Teja',
    email: 'ravi@gmail.com',
    phone: '9123456781',
    password: 'password123',
    role: 'patient',
  });

  const patient3 = await User.create({
    name: 'Sita Devi',
    email: 'sita@gmail.com',
    phone: '9123456782',
    password: 'password123',
    role: 'patient',
  });

  const patient4 = await User.create({
    name: 'Arun Verma',
    email: 'arun@gmail.com',
    phone: '9123456783',
    password: 'password123',
    role: 'patient',
  });

  const patient5 = await User.create({
    name: 'Priya Sharma',
    email: 'priya@gmail.com',
    phone: '9123456784',
    password: 'password123',
    role: 'patient',
  });

  const today = getTodayString();
  const futureDate1 = getFutureDateString(3); // 3 days ahead
  const futureDate2 = getFutureDateString(6); // 6 days ahead

  const drKumar = doctorDocs[0]; // Dr. Suresh Kumar - Apollo Clinic Anandapuram
  const drMVRao = doctorDocs[7]; // Dr. M. V. Rao - Care Health Clinic Madhurawada

  // TODAY'S LIVE QUEUE FOR DR. SURESH KUMAR
  await Queue.create([
    {
      hospitalId: hospital1._id,
      doctorId: drKumar._id,
      departmentName: 'Cardiology',
      date: today,
      session: 'Morning',
      tokenNumber: 1,
      patientId: patient2._id,
      patientName: patient2.name,
      patientPhone: patient2.phone,
      status: 'completed',
      calledAt: new Date(Date.now() - 45 * 60 * 1000),
      completedAt: new Date(Date.now() - 30 * 60 * 1000),
    },
    {
      hospitalId: hospital1._id,
      doctorId: drKumar._id,
      departmentName: 'Cardiology',
      date: today,
      session: 'Morning',
      tokenNumber: 2,
      patientId: patient3._id,
      patientName: patient3.name,
      patientPhone: patient3.phone,
      status: 'completed',
      calledAt: new Date(Date.now() - 28 * 60 * 1000),
      completedAt: new Date(Date.now() - 15 * 60 * 1000),
    },
    {
      hospitalId: hospital1._id,
      doctorId: drKumar._id,
      departmentName: 'Cardiology',
      date: today,
      session: 'Morning',
      tokenNumber: 3,
      patientId: patient4._id,
      patientName: patient4.name,
      patientPhone: patient4.phone,
      status: 'in-progress',
      calledAt: new Date(Date.now() - 5 * 60 * 1000),
    },
    {
      hospitalId: hospital1._id,
      doctorId: drKumar._id,
      departmentName: 'Cardiology',
      date: today,
      session: 'Morning',
      tokenNumber: 4,
      patientId: patient1._id,
      patientName: patient1.name,
      patientPhone: patient1.phone,
      status: 'waiting',
    },
    {
      hospitalId: hospital1._id,
      doctorId: drKumar._id,
      departmentName: 'Cardiology',
      date: today,
      session: 'Morning',
      tokenNumber: 5,
      patientId: patient5._id,
      patientName: patient5.name,
      patientPhone: patient5.phone,
      status: 'waiting',
    },
  ]);

  // PRE-SEED FUTURE APPOINTMENTS (3 DAYS AHEAD)
  await Queue.create([
    {
      hospitalId: hospital1._id,
      doctorId: drKumar._id,
      departmentName: 'Cardiology',
      date: futureDate1,
      session: 'Morning',
      tokenNumber: 1,
      patientId: patient1._id,
      patientName: patient1.name,
      patientPhone: patient1.phone,
      status: 'waiting',
    },
    {
      hospitalId: hospital1._id,
      doctorId: drKumar._id,
      departmentName: 'Cardiology',
      date: futureDate1,
      session: 'Morning',
      tokenNumber: 2,
      patientId: patient2._id,
      patientName: patient2.name,
      patientPhone: patient2.phone,
      status: 'waiting',
    },
    {
      hospitalId: hospital3._id,
      doctorId: drMVRao._id,
      departmentName: 'Neurology',
      date: futureDate2,
      session: 'Afternoon',
      tokenNumber: 1,
      patientId: patient1._id,
      patientName: patient1.name,
      patientPhone: patient1.phone,
      status: 'waiting',
    },
  ]);

  // Seed sample notifications
  await Notification.create([
    {
      userId: patient1._id,
      message: `Token #4 booked for Dr. Suresh Kumar (Morning Session) today.`,
      type: 'info',
    },
    {
      userId: patient1._id,
      message: `Your appointment is scheduled for ${futureDate2} (Afternoon Session) with Dr. M. V. Rao at Care Health Clinic – Madhurawada.`,
      type: 'info',
    },
  ]);

  console.log('[Seed Script]: Successfully seeded updated database with Hospitals, Localities, Doctors, Today & Future Date Appointments!');
};

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/queueless';
    await mongoose.connect(mongoUri);
    console.log(`[Seed Script]: Connected to MongoDB at ${mongoUri}`);

    await seedDatabaseInternal();

    console.log('--- DEMO CREDENTIALS ---');
    console.log('Admin:         admin@queueless.com / password123');
    console.log('Receptionist:  reception@queueless.com / password123');
    console.log('Doctor:        dr.kumar@queueless.com / password123');
    console.log('Doctor:        dr.sharma@queueless.com / password123');
    console.log('Patient:       narendra@gmail.com / password123 (Today Token #4 & Future Appointment)');
    console.log('------------------------');

    process.exit(0);
  } catch (error) {
    console.error('[Seed Script Error]:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabaseInternal };
