const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  phone: { type: String, default: '' },
  email: { type: String, default: '' },
  bloodGroup: { type: String, default: '' },
  address: { type: String, default: '' },
  medicalHistory: { type: String, default: '' },
  allergies: { type: String, default: '' },
  emergencyContact: { type: String, default: '' },
  totalScans: { type: Number, default: 0 },
  lastVisit: { type: Date, default: null },
}, { timestamps: true });

// Index for fast search
patientSchema.index({ doctor: 1, name: 'text' });

module.exports = mongoose.model('Patient', patientSchema);
