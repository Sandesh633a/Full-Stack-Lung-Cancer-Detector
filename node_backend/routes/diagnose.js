const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const auth = require('../middleware/auth');
const Diagnosis = require('../models/Diagnosis');
const Patient = require('../models/Patient');
const router = express.Router();

// Configure multer for file uploads
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|bmp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype.split('/')[1]);
    if (ext || mime) return cb(null, true);
    cb(new Error('Only image files (JPEG, PNG, BMP) are allowed.'));
  },
});

// POST /api/diagnose — Upload X-ray, proxy to Python AI, save result
router.post('/', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image file uploaded.' });

    // Forward image to Python AI backend
    const formData = new FormData();
    formData.append('file', fs.createReadStream(req.file.path), req.file.originalname);

    const pythonRes = await axios.post(
      `${process.env.PYTHON_API_URL}/predict`,
      formData,
      { headers: formData.getHeaders(), timeout: 30000 }
    );

    const { prediction_index, prediction_label } = pythonRes.data;

    // Save diagnosis to database
    const diagnosisData = {
      doctor: req.user._id,
      imagePath: `/uploads/${req.file.filename}`,
      originalFilename: req.file.originalname,
      predictionLabel: prediction_label,
      predictionIndex: prediction_index,
    };

    // Optionally link to a patient
    if (req.body.patientId) {
      const patient = await Patient.findOne({ _id: req.body.patientId, doctor: req.user._id });
      if (patient) {
        diagnosisData.patient = patient._id;
        patient.totalScans += 1;
        patient.lastVisit = new Date();
        await patient.save();
      }
    }

    const diagnosis = await Diagnosis.create(diagnosisData);
    const populated = await Diagnosis.findById(diagnosis._id).populate('patient', 'name age gender');

    res.json({
      diagnosis: populated,
      prediction_index,
      prediction_label,
    });
  } catch (err) {
    console.error('Diagnosis error:', err.message);
    if (err.code === 'ECONNREFUSED') {
      return res.status(503).json({ error: 'AI service unavailable. Make sure the Python backend is running.' });
    }
    res.status(500).json({ error: 'Diagnosis failed: ' + err.message });
  }
});

// PUT /api/diagnose/:id/notes — Add/update notes for a diagnosis
router.put('/:id/notes', auth, async (req, res) => {
  try {
    const { notes, followUpDate, followUpNotes } = req.body;
    const diagnosis = await Diagnosis.findOneAndUpdate(
      { _id: req.params.id, doctor: req.user._id },
      { notes, followUpDate, followUpNotes },
      { new: true }
    ).populate('patient', 'name age gender');

    if (!diagnosis) return res.status(404).json({ error: 'Diagnosis not found.' });
    res.json({ diagnosis });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
