const express = require('express');
const router = express.Router();
const { getAppointments, getActiveQueue } = require('../controllers/patientController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/appointments', protect, authorize('patient'), getAppointments);
router.get('/queue', protect, authorize('patient'), getActiveQueue);

module.exports = router;
