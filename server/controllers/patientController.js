const Queue = require('../models/Queue');

// @desc    Get logged in patient appointment history
// @route   GET /api/patients/appointments
// @access  Private (Patient)
const getAppointments = async (req, res) => {
  try {
    const appointments = await Queue.find({ patientId: req.user._id })
      .sort({ createdAt: -1 })
      .populate({
        path: 'doctorId',
        select: 'name specialization department roomNumber averageConsultationTime',
      })
      .populate({
        path: 'hospitalId',
        select: 'name locality address phone',
      });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get active token for logged in patient
// @route   GET /api/patients/queue
// @access  Private (Patient)
const getActiveQueue = async (req, res) => {
  try {
    const activeQueue = await Queue.find({
      patientId: req.user._id,
      status: { $in: ['waiting', 'called', 'in-progress'] },
    })
      .sort({ createdAt: -1 })
      .populate({
        path: 'doctorId',
        select: 'name specialization department roomNumber averageConsultationTime',
      })
      .populate({
        path: 'hospitalId',
        select: 'name locality address phone',
      });

    res.json(activeQueue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAppointments,
  getActiveQueue,
};
