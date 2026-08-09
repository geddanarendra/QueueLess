const Hospital = require('../models/Hospital');
const Doctor = require('../models/Doctor');

// @desc    Get all hospitals (filterable by locality or search string)
// @route   GET /api/hospitals
// @access  Public
const getHospitals = async (req, res) => {
  try {
    const { locality, search } = req.query;
    let query = { isActive: true };

    if (locality) {
      query.locality = new RegExp(`^${locality}$`, 'i');
    }

    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { locality: new RegExp(search, 'i') },
        { address: new RegExp(search, 'i') },
        { departments: new RegExp(search, 'i') },
      ];
    }

    const hospitals = await Hospital.find(query);

    // Populate doctor counts for each hospital
    const hospitalsWithCounts = await Promise.all(
      hospitals.map(async (hosp) => {
        const doctorCount = await Doctor.countDocuments({ hospitalId: hosp._id, available: true });
        return {
          ...hosp.toObject(),
          doctorCount,
        };
      })
    );

    res.json(hospitalsWithCounts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get hospital by ID with doctors & departments
// @route   GET /api/hospitals/:id
// @access  Public
const getHospitalById = async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    const doctors = await Doctor.find({ hospitalId: hospital._id }).populate('userId', 'name email phone');

    res.json({
      ...hospital.toObject(),
      doctors,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new hospital profile
// @route   POST /api/hospitals
// @access  Private (Admin / Receptionist)
const createHospital = async (req, res) => {
  try {
    const { name, locality, address, departments, phone, openTime, closeTime } = req.body;

    if (!name || !locality || !address) {
      return res.status(400).json({ message: 'Hospital name, locality, and address are required' });
    }

    const hospital = await Hospital.create({
      name,
      locality,
      address,
      departments: departments || ['General Medicine'],
      phone: phone || '',
      openTime: openTime || '08:00 AM',
      closeTime: closeTime || '08:00 PM',
      isActive: true,
    });

    res.status(201).json(hospital);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getHospitals,
  getHospitalById,
  createHospital,
};
