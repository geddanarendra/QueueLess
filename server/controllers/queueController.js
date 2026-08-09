const Queue = require('../models/Queue');
const Doctor = require('../models/Doctor');
const Hospital = require('../models/Hospital');
const Notification = require('../models/Notification');

const SESSION_CAPACITIES = {
  Morning: 30,
  Afternoon: 25,
  Evening: 20,
};

const getTodayString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// @desc    Book a new token for a doctor & hospital queue session
// @route   POST /api/queue/book
// @access  Public / Protected
const bookToken = async (req, res) => {
  try {
    const { doctorId, hospitalId, date, session, patientName, patientPhone } = req.body;

    if (!doctorId) {
      return res.status(400).json({ message: 'Doctor ID is required' });
    }

    const doctor = await Doctor.findById(doctorId).populate('hospitalId');
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    if (!doctor.available) {
      return res.status(400).json({ message: 'Doctor is currently unavailable for booking' });
    }

    const assignedHospitalId = hospitalId || doctor.hospitalId?._id;
    if (!assignedHospitalId) {
      return res.status(400).json({ message: 'Hospital ID is required' });
    }

    const todayStr = getTodayString();
    const bookingDate = date || todayStr;

    // Past date check
    if (bookingDate < todayStr) {
      return res.status(400).json({ message: 'Cannot book appointments for past dates' });
    }

    const bookingSession = session || 'Morning';
    const capacity = SESSION_CAPACITIES[bookingSession] || 30;

    // Check session capacity
    const currentBookedCount = await Queue.countDocuments({
      hospitalId: assignedHospitalId,
      doctorId,
      date: bookingDate,
      session: bookingSession,
      status: { $ne: 'cancelled' },
    });

    if (currentBookedCount >= capacity) {
      return res.status(400).json({
        message: `${bookingSession} Session is FULL for this doctor on ${bookingDate} (${capacity}/${capacity} tokens booked)`,
      });
    }

    const patientId = req.user ? req.user._id : null;
    const displayName = patientName || (req.user ? req.user.name : 'Walk-in Patient');
    const displayPhone = patientPhone || (req.user ? req.user.phone : '');

    // Prevent duplicate active token for same patient, doctor, date & session
    if (patientId) {
      const existingToken = await Queue.findOne({
        hospitalId: assignedHospitalId,
        doctorId,
        date: bookingDate,
        session: bookingSession,
        patientId,
        status: { $in: ['waiting', 'called', 'in-progress'] },
      });

      if (existingToken) {
        return res.status(400).json({
          message: `You already have active Token #${existingToken.tokenNumber} for Dr. ${doctor.name} (${bookingSession} Session) on ${bookingDate}`,
          existingToken,
        });
      }
    }

    // Atomic token calculation starting at #1 per (hospitalId + doctorId + date + session)
    const lastTokenEntry = await Queue.findOne({
      hospitalId: assignedHospitalId,
      doctorId,
      date: bookingDate,
      session: bookingSession,
    }).sort({ tokenNumber: -1 });

    const nextTokenNumber = lastTokenEntry ? lastTokenEntry.tokenNumber + 1 : 1;

    const newQueueItem = await Queue.create({
      hospitalId: assignedHospitalId,
      doctorId,
      departmentName: doctor.department,
      date: bookingDate,
      session: bookingSession,
      tokenNumber: nextTokenNumber,
      patientId,
      patientName: displayName,
      patientPhone: displayPhone,
      status: 'waiting',
    });

    // Create contextual notification
    if (patientId) {
      const notifMsg =
        bookingDate > todayStr
          ? `Your appointment is scheduled for ${bookingDate} (${bookingSession} Session) at ${doctor.hospitalId.name}. Token #${nextTokenNumber}.`
          : `Token #${nextTokenNumber} booked for Dr. ${doctor.name} (${bookingSession} Session) today.`;

      await Notification.create({
        userId: patientId,
        message: notifMsg,
        type: 'info',
      });
    }

    const isFutureDate = bookingDate > todayStr;
    let waitingBefore = 0;
    let estimatedWaitTime = 0;

    if (!isFutureDate) {
      waitingBefore = await Queue.countDocuments({
        hospitalId: assignedHospitalId,
        doctorId,
        date: bookingDate,
        session: bookingSession,
        status: { $in: ['waiting', 'called', 'in-progress'] },
        tokenNumber: { $lt: nextTokenNumber },
      });
      estimatedWaitTime = waitingBefore * (doctor.averageConsultationTime || 10);
    }

    res.status(201).json({
      success: true,
      message: isFutureDate ? 'Upcoming appointment booked successfully' : 'Token generated successfully',
      token: newQueueItem,
      doctorName: doctor.name,
      hospitalName: doctor.hospitalId ? doctor.hospitalId.name : 'Hospital',
      roomNumber: doctor.roomNumber,
      session: bookingSession,
      date: bookingDate,
      isUpcoming: isFutureDate,
      patientsAhead: waitingBefore,
      estimatedWaitTime,
      sessionCapacity: capacity,
      bookedCount: currentBookedCount + 1,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get queue & appointments for a doctor & session on a given date
// @route   GET /api/queue/today/:doctorId
// @access  Public / Staff
const getTodayQueue = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const queryDate = req.query.date || getTodayString();
    const querySession = req.query.session;
    const todayStr = getTodayString();

    const doctor = await Doctor.findById(doctorId).populate('hospitalId');
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    let filter = { doctorId, date: queryDate };
    if (querySession && querySession !== 'All Sessions') {
      filter.session = querySession;
    }

    const queueList = await Queue.find(filter)
      .sort({ tokenNumber: 1 })
      .populate('patientId', 'name email phone')
      .populate('hospitalId', 'name locality address');

    const activeSessionName = querySession && querySession !== 'All Sessions' ? querySession : 'Morning';
    const capacity = SESSION_CAPACITIES[activeSessionName] || 30;

    const stats = {
      total: queueList.length,
      waiting: queueList.filter((q) => q.status === 'waiting').length,
      called: queueList.filter((q) => q.status === 'called').length,
      inProgress: queueList.filter((q) => q.status === 'in-progress').length,
      completed: queueList.filter((q) => q.status === 'completed').length,
      skipped: queueList.filter((q) => q.status === 'skipped').length,
      cancelled: queueList.filter((q) => q.status === 'cancelled').length,
      capacity,
      available: Math.max(0, capacity - queueList.filter((q) => q.status !== 'cancelled').length),
    };

    const activeServing = queueList.find(
      (q) => q.status === 'in-progress' || q.status === 'called'
    );

    const isFutureDate = queryDate > todayStr;

    res.json({
      doctor,
      hospital: doctor.hospitalId,
      date: queryDate,
      session: querySession || 'All Sessions',
      isUpcoming: isFutureDate,
      stats,
      currentServingToken: activeServing ? activeServing.tokenNumber : null,
      queue: queueList,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get live status for a specific token
// @route   GET /api/queue/status/:tokenId
// @access  Public / Protected
const getTokenStatus = async (req, res) => {
  try {
    const tokenItem = await Queue.findById(req.params.tokenId)
      .populate('doctorId')
      .populate('hospitalId');

    if (!tokenItem) {
      return res.status(404).json({ message: 'Token not found' });
    }

    const doctor = tokenItem.doctorId;
    const hospital = tokenItem.hospitalId;
    const todayStr = getTodayString();
    const isFutureDate = tokenItem.date > todayStr;

    if (isFutureDate) {
      return res.json({
        tokenId: tokenItem._id,
        tokenNumber: tokenItem.tokenNumber,
        patientName: tokenItem.patientName,
        doctorName: doctor.name,
        department: doctor.department,
        hospitalName: hospital.name,
        locality: hospital.locality,
        roomNumber: doctor.roomNumber,
        session: tokenItem.session,
        status: 'upcoming',
        date: tokenItem.date,
        isUpcoming: true,
        currentTokenNumber: null,
        patientsAhead: null,
        estimatedWaitTime: null,
        statusMessage: `Queue tracking will begin when the selected session starts on ${tokenItem.date}`,
      });
    }

    // Active session logic for today
    const currentActiveToken = await Queue.findOne({
      hospitalId: hospital._id,
      doctorId: doctor._id,
      date: tokenItem.date,
      session: tokenItem.session,
      status: { $in: ['in-progress', 'called'] },
    }).sort({ tokenNumber: 1 });

    const patientsAhead = await Queue.countDocuments({
      hospitalId: hospital._id,
      doctorId: doctor._id,
      date: tokenItem.date,
      session: tokenItem.session,
      status: { $in: ['waiting', 'called', 'in-progress'] },
      tokenNumber: { $lt: tokenItem.tokenNumber },
    });

    const estimatedWaitTime = patientsAhead * (doctor.averageConsultationTime || 10);

    res.json({
      tokenId: tokenItem._id,
      tokenNumber: tokenItem.tokenNumber,
      patientName: tokenItem.patientName,
      doctorName: doctor.name,
      department: doctor.department,
      hospitalName: hospital.name,
      locality: hospital.locality,
      roomNumber: doctor.roomNumber,
      session: tokenItem.session,
      status: tokenItem.status,
      date: tokenItem.date,
      isUpcoming: false,
      currentTokenNumber: currentActiveToken ? currentActiveToken.tokenNumber : null,
      patientsAhead,
      estimatedWaitTime,
      averageConsultationTime: doctor.averageConsultationTime,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Call patient (Guard against future dates)
// @route   PUT /api/queue/:id/call
// @access  Private (Staff / Doctor)
const callPatient = async (req, res) => {
  try {
    const tokenItem = await Queue.findById(req.params.id)
      .populate('doctorId')
      .populate('hospitalId');

    if (!tokenItem) {
      return res.status(404).json({ message: 'Token not found' });
    }

    const todayStr = getTodayString();
    if (tokenItem.date > todayStr) {
      return res.status(400).json({ message: `Cannot call patients for future date (${tokenItem.date}). Queue starts on appointment date.` });
    }

    tokenItem.status = 'called';
    tokenItem.calledAt = new Date();
    await tokenItem.save();

    if (tokenItem.patientId) {
      await Notification.create({
        userId: tokenItem.patientId,
        message: `Token #${tokenItem.tokenNumber} called at ${tokenItem.hospitalId.name}! Please proceed to ${tokenItem.doctorId.roomNumber}.`,
        type: 'your_turn',
      });
    }

    const nextWaiting = await Queue.findOne({
      hospitalId: tokenItem.hospitalId._id,
      doctorId: tokenItem.doctorId._id,
      date: tokenItem.date,
      session: tokenItem.session,
      status: 'waiting',
      tokenNumber: { $gt: tokenItem.tokenNumber },
    }).sort({ tokenNumber: 1 });

    if (nextWaiting && nextWaiting.patientId) {
      await Notification.create({
        userId: nextWaiting.patientId,
        message: `Token #${nextWaiting.tokenNumber} is next in queue for Dr. ${tokenItem.doctorId.name}.`,
        type: 'approaching',
      });
    }

    res.json({ success: true, message: `Token #${tokenItem.tokenNumber} called`, token: tokenItem });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Start consultation (Guard against future dates)
// @route   PUT /api/queue/:id/start
// @access  Private (Staff / Doctor)
const startConsultation = async (req, res) => {
  try {
    const tokenItem = await Queue.findById(req.params.id);
    if (!tokenItem) {
      return res.status(404).json({ message: 'Token not found' });
    }

    const todayStr = getTodayString();
    if (tokenItem.date > todayStr) {
      return res.status(400).json({ message: `Cannot start consultation for future appointment date (${tokenItem.date})` });
    }

    tokenItem.status = 'in-progress';
    await tokenItem.save();

    res.json({ success: true, message: `Consultation started for Token #${tokenItem.tokenNumber}`, token: tokenItem });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Complete patient consultation
// @route   PUT /api/queue/:id/complete
// @access  Private (Staff / Doctor)
const completePatient = async (req, res) => {
  try {
    const tokenItem = await Queue.findById(req.params.id).populate('doctorId');
    if (!tokenItem) {
      return res.status(404).json({ message: 'Token not found' });
    }

    const todayStr = getTodayString();
    if (tokenItem.date > todayStr) {
      return res.status(400).json({ message: `Cannot complete consultation for future appointment date (${tokenItem.date})` });
    }

    tokenItem.status = 'completed';
    tokenItem.completedAt = new Date();
    await tokenItem.save();

    if (tokenItem.patientId) {
      await Notification.create({
        userId: tokenItem.patientId,
        message: `Consultation for Token #${tokenItem.tokenNumber} is completed. Thank you!`,
        type: 'info',
      });
    }

    res.json({ success: true, message: `Token #${tokenItem.tokenNumber} marked completed`, token: tokenItem });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Skip patient
// @route   PUT /api/queue/:id/skip
// @access  Private (Staff / Doctor)
const skipPatient = async (req, res) => {
  try {
    const tokenItem = await Queue.findById(req.params.id);
    if (!tokenItem) {
      return res.status(404).json({ message: 'Token not found' });
    }

    const todayStr = getTodayString();
    if (tokenItem.date > todayStr) {
      return res.status(400).json({ message: `Cannot skip patient for future appointment date (${tokenItem.date})` });
    }

    tokenItem.status = 'skipped';
    await tokenItem.save();

    if (tokenItem.patientId) {
      await Notification.create({
        userId: tokenItem.patientId,
        message: `Token #${tokenItem.tokenNumber} was skipped because patient was absent.`,
        type: 'info',
      });
    }

    res.json({ success: true, message: `Token #${tokenItem.tokenNumber} marked skipped`, token: tokenItem });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel token
// @route   PUT /api/queue/:id/cancel
// @access  Private (Patient / Staff)
const cancelToken = async (req, res) => {
  try {
    const tokenItem = await Queue.findById(req.params.id);
    if (!tokenItem) {
      return res.status(404).json({ message: 'Token not found' });
    }

    if (tokenItem.status === 'completed') {
      return res.status(400).json({ message: 'Cannot cancel a completed token' });
    }

    tokenItem.status = 'cancelled';
    await tokenItem.save();

    if (tokenItem.patientId) {
      await Notification.create({
        userId: tokenItem.patientId,
        message: `Token #${tokenItem.tokenNumber} for ${tokenItem.date} has been cancelled.`,
        type: 'cancelled',
      });
    }

    res.json({ success: true, message: `Token #${tokenItem.tokenNumber} cancelled`, token: tokenItem });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  bookToken,
  getTodayQueue,
  getTokenStatus,
  callPatient,
  startConsultation,
  completePatient,
  skipPatient,
  cancelToken,
};
