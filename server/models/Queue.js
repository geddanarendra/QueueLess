const mongoose = require('mongoose');

const queueSchema = new mongoose.Schema(
  {
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    departmentName: {
      type: String,
      default: 'General Medicine',
    },
    date: {
      type: String,
      required: true, // Format: YYYY-MM-DD
    },
    session: {
      type: String,
      enum: ['Morning', 'Afternoon', 'Evening'],
      default: 'Morning',
      required: true,
    },
    tokenNumber: {
      type: Number,
      required: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // Can be null for walk-in patients created by receptionist
    },
    patientName: {
      type: String,
      required: [true, 'Patient name is required'],
      trim: true,
    },
    patientPhone: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['waiting', 'called', 'in-progress', 'completed', 'skipped', 'cancelled'],
      default: 'waiting',
    },
    calledAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure fast queries & unique token lookup per queue session
queueSchema.index({ hospitalId: 1, doctorId: 1, date: 1, session: 1, tokenNumber: 1 });

module.exports = mongoose.model('Queue', queueSchema);
