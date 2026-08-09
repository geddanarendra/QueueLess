const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hospital name is required'],
      trim: true,
    },
    locality: {
      type: String,
      required: [true, 'Locality is required'],
      trim: true,
      index: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    departments: [
      {
        type: String,
        trim: true,
      },
    ],
    phone: {
      type: String,
      default: '',
    },
    openTime: {
      type: String,
      default: '08:00 AM',
    },
    closeTime: {
      type: String,
      default: '08:00 PM',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Hospital', hospitalSchema);
