const express = require('express');
const auth = require('../middleware/auth');
const Diagnosis = require('../models/Diagnosis');
const router = express.Router();

// GET /api/history — Get diagnosis history with filters
router.get('/', auth, async (req, res) => {
  try {
    const { patientId, result, startDate, endDate, page = 1, limit = 20 } = req.query;
    const query = { doctor: req.user._id };

    if (patientId) query.patient = patientId;
    if (result) query.predictionLabel = result;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const total = await Diagnosis.countDocuments(query);
    const diagnoses = await Diagnosis.find(query)
      .populate('patient', 'name age gender')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ diagnoses, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/history/:id — Get single diagnosis detail
router.get('/:id', auth, async (req, res) => {
  try {
    const diagnosis = await Diagnosis.findOne({ _id: req.params.id, doctor: req.user._id })
      .populate('patient', 'name age gender phone email medicalHistory');
    if (!diagnosis) return res.status(404).json({ error: 'Diagnosis not found.' });
    res.json({ diagnosis });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/history/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const diagnosis = await Diagnosis.findOneAndDelete({ _id: req.params.id, doctor: req.user._id });
    if (!diagnosis) return res.status(404).json({ error: 'Diagnosis not found.' });
    res.json({ message: 'Diagnosis record deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
