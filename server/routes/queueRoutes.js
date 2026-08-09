const express = require('express');
const router = express.Router();
const {
  bookToken,
  getTodayQueue,
  getTokenStatus,
  callPatient,
  startConsultation,
  completePatient,
  skipPatient,
  cancelToken,
} = require('../controllers/queueController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Optional auth for booking (logged in patients or walk-ins)
const optionalProtect = (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

router.post('/book', optionalProtect, bookToken);
router.get('/today/:doctorId', getTodayQueue);
router.get('/status/:tokenId', getTokenStatus);

router.put('/:id/call', protect, authorize('doctor', 'receptionist', 'admin'), callPatient);
router.put('/:id/start', protect, authorize('doctor', 'receptionist', 'admin'), startConsultation);
router.put('/:id/complete', protect, authorize('doctor', 'receptionist', 'admin'), completePatient);
router.put('/:id/skip', protect, authorize('doctor', 'receptionist', 'admin'), skipPatient);
router.put('/:id/cancel', protect, cancelToken);

module.exports = router;
