const express = require('express');
const router = express.Router();
const { getHospitals, getHospitalById, createHospital } = require('../controllers/hospitalController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', getHospitals);
router.get('/:id', getHospitalById);
router.post('/', protect, authorize('admin', 'receptionist'), createHospital);

module.exports = router;
