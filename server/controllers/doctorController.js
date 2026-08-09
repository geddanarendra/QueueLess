const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Queue = require('../models/Queue');

const getTodayString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// @desc    Get all doctors (filterable by hospitalId, department, locality, or search query)
// @route   GET /api/doctors
// @access  Public
const getDoctors = async (req, res) => {
  try {
    const { hospitalId, department, locality, available, search } = req.query;
    let query = {};

    if (hospitalId) {
      query.hospitalId = hospitalId;
    }
    if (department) {
      query.department = new RegExp(`^${department}$`, 'i');
    }
    if (available !== undefined) {
      query.available = available === 'true';
    }

    let doctors = await Doctor.find(query)
      .populate('userId', 'name email phone')
      .populate('hospitalId', 'name locality address phone openTime closeTime');

    // Filter by locality or search text if specified
    if (locality) {
      doctors = doctors.filter(
        (doc) => doc.hospitalId && doc.hospitalId.locality.toLowerCase() === locality.toLowerCase()
      );
    }

    if (search) {
      const s = search.toLowerCase();
      doctors = doctors.filter(
        (doc) =>
          doc.name.toLowerCase().includes(s) ||
          doc.specialization.toLowerCase().includes(s) ||
          doc.department.toLowerCase().includes(s) ||
          (doc.hospitalId && doc.hospitalId.name.toLowerCase().includes(s)) ||
          (doc.hospitalId && doc.hospitalId.locality.toLowerCase().includes(s))
      );
    }

    // Enhance doctor profiles with live queue metrics
    const today = getTodayString();
    const doctorsWithQueueStats = await Promise.all(
      doctors.map(async (doc) => {
        const queueCount = await Queue.countDocuments({
          doctorId: doc._id,
          date: today,
          status: { $in: ['waiting', 'called', 'in-progress'] },
        });

        const estWait = queueCount * (doc.averageConsultationTime || 10);

        return {
          ...doc.toObject(),
          currentQueueLength: queueCount,
          estimatedWaitTimeMinutes: estWait,
        };
      })
    );

    res.json(doctorsWithQueueStats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('userId', 'name email phone')
      .populate('hospitalId', 'name locality address phone openTime closeTime');

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const today = getTodayString();
    const queueCount = await Queue.countDocuments({
      doctorId: doctor._id,
      date: today,
      status: { $in: ['waiting', 'called', 'in-progress'] },
    });

    res.json({
      ...doctor.toObject(),
      currentQueueLength: queueCount,
      estimatedWaitTimeMinutes: queueCount * (doctor.averageConsultationTime || 10),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a doctor profile
// @route   POST /api/doctors
// @access  Private (Admin/Receptionist)
const createDoctor = async (req, res) => {
  try {
    const { userId, hospitalId, name, specialization, department, experience, roomNumber, averageConsultationTime } = req.body;

    const user = await User.findById(userId);
    if (!user || user.role !== 'doctor') {
      return res.status(400).json({ message: 'User ID must belong to a user with role "doctor"' });
    }

    const doctorExists = await Doctor.findOne({ userId });
    if (doctorExists) {
      return res.status(400).json({ message: 'Doctor profile already exists for this user' });
    }

    const doctor = await Doctor.create({
      userId,
      hospitalId,
      name: name || user.name,
      specialization,
      department,
      experience: experience || 5,
      roomNumber,
      averageConsultationTime: averageConsultationTime || 10,
      available: true,
    });

    res.status(201).json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update doctor profile / settings
// @route   PUT /api/doctors/:id
// @access  Private (Admin/Doctor/Receptionist)
const updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const { specialization, department, experience, roomNumber, averageConsultationTime, available } = req.body;

    if (specialization !== undefined) doctor.specialization = specialization;
    if (department !== undefined) doctor.department = department;
    if (experience !== undefined) doctor.experience = experience;
    if (roomNumber !== undefined) doctor.roomNumber = roomNumber;
    if (averageConsultationTime !== undefined) doctor.averageConsultationTime = averageConsultationTime;
    if (available !== undefined) doctor.available = available;

    const updatedDoctor = await doctor.save();
    res.json(updatedDoctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
};
