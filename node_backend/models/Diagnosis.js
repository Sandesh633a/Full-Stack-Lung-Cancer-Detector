const mongoose = require('mongoose');

const diagnosisSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', default: null },
  imagePath: { type: String, required: true },
  originalFilename: { type: String, default: '' },
  predictionLabel: { type: String, enum: ['Normal', 'Pneumonia', 'Unknown'], required: true },
  predictionIndex: { type: Number, required: true },
  confidence: { type: Number, default: null },
  notes: { type: String, default: '' },
  followUpDate: { type: Date, default: null },
  followUpNotes: { type: String, default: '' },
  reportGenerated: { type: Boolean, default: false },
}, { timestamps: true });

diagnosisSchema.index({ doctor: 1, createdAt: -1 });
diagnosisSchema.index({ patient: 1, createdAt: -1 });

module.exports = mongoose.model('Diagnosis', diagnosisSchema);
