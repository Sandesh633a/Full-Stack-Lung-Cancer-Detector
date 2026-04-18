const express = require('express');
const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');
const Diagnosis = require('../models/Diagnosis');
const router = express.Router();

function drawLine(doc, y, color = '#e2e8f0', thickness = 0.5) {
  doc.strokeColor(color).lineWidth(thickness).moveTo(40, y).lineTo(555, y).stroke();
}

function printKeyValue(doc, label, value, x1, x2, y, valColor = '#1e293b', boldVal = false) {
  if (!value && value !== 0) return y;
  doc.fontSize(8.5).fillColor('#64748b').font('Helvetica').text(label, x1, y, { width: x2 - x1 - 5 });
  doc.fontSize(8.5).fillColor(valColor).font(boldVal ? 'Helvetica-Bold' : 'Helvetica').text(String(value), x2, y, { width: 555 - x2 });
  return doc.y + 2; // Return the ending Y position
}

router.get('/:diagnosisId', auth, async (req, res) => {
  try {
    const diagnosis = await Diagnosis.findOne({ _id: req.params.diagnosisId, doctor: req.user._id })
      .populate('patient', 'name age gender phone email medicalHistory bloodGroup allergies address emergencyContact');

    if (!diagnosis) return res.status(404).json({ error: 'Diagnosis not found.' });

    // A4 is 595.28 x 841.89 points
    const doc = new PDFDocument({ size: 'A4', margin: 40, autoFirstPage: false, bufferPages: true });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=LungAI_Report_${diagnosis._id}.pdf`);
    doc.pipe(res);
    doc.addPage();

    const p = diagnosis.patient || {};
    const isNormal = diagnosis.predictionLabel === 'Normal';
    const resultColor = isNormal ? '#059669' : '#dc2626'; // Emerald vs Red
    const now = new Date(diagnosis.createdAt);

    // ═══════════════════════════════════════════════════
    // HEADER (Dark) height: 60
    // ═══════════════════════════════════════════════════
    doc.rect(0, 0, 595.28, 70).fill('#0f172a');
    doc.fontSize(22).fillColor('#14b8a6').font('Helvetica-Bold').text('LungAI', 40, 20);
    doc.fontSize(8).fillColor('#94a3b8').font('Helvetica').text('Clinical X-Ray Report', 40, 45);

    doc.fontSize(7).fillColor('#cbd5e1').text(`Report ID: ${diagnosis._id}`, 350, 20, { align: 'right', width: 205 });
    doc.text(`Generated Date: ${now.toLocaleString()}`, 350, 32, { align: 'right', width: 205 });
    doc.font('Helvetica-Bold').text('CONFIDENTIAL MEDICAL RECORD', 350, 45, { align: 'right', width: 205 });

    let currentY = 85;

    // ═══════════════════════════════════════════════════
    // 1. DOCTOR & PATIENT INFO (2 columns)
    // ═══════════════════════════════════════════════════
    doc.fontSize(10).fillColor('#0d9488').font('Helvetica-Bold').text('ATTENDING PHYSICIAN', 40, currentY);
    doc.fontSize(10).fillColor('#0d9488').font('Helvetica-Bold').text('PATIENT DEMOGRAPHICS', 300, currentY);
    currentY += 15;
    drawLine(doc, currentY, '#0d9488', 1);
    currentY += 8;

    let col1Y = currentY;
    col1Y = printKeyValue(doc, 'Doctor Name', `Dr. ${req.user.name}`, 40, 100, col1Y, '#1e293b', true);
    col1Y = printKeyValue(doc, 'Specialty', req.user.specialization || 'General Practice', 40, 100, col1Y);
    col1Y = printKeyValue(doc, 'Email', req.user.email, 40, 100, col1Y);

    let col2Y = currentY;
    col2Y = printKeyValue(doc, 'Patient Name', p.name || 'Unknown', 300, 370, col2Y, '#1e293b', true);
    col2Y = printKeyValue(doc, 'Age / Gender', `${p.age || 'N/A'} yrs / ${p.gender || 'N/A'}`, 300, 370, col2Y);
    col2Y = printKeyValue(doc, 'Blood Group', p.bloodGroup || 'N/A', 300, 370, col2Y);
    col2Y = printKeyValue(doc, 'Contact', p.phone || 'N/A', 300, 370, col2Y);

    currentY = Math.max(col1Y, col2Y) + 5;

    // ═══════════════════════════════════════════════════
    // Background History
    // ═══════════════════════════════════════════════════
    if (p.medicalHistory || p.allergies) {
      if (p.medicalHistory) {
         currentY = printKeyValue(doc, 'Medical History', p.medicalHistory, 40, 100, currentY);
      }
      if (p.allergies) {
         currentY = printKeyValue(doc, 'Known Allergies', p.allergies, 40, 100, currentY, '#dc2626', true);
      }
    }

    currentY += 10;

    // ═══════════════════════════════════════════════════
    // 2. DIAGNOSTIC RESULT (Highlight Box)
    // ═══════════════════════════════════════════════════
    const resultBoxHeight = 45;
    const bannerColor = isNormal ? '#ecfdf5' : '#fef2f2';
    const bannerBorder = isNormal ? '#34d399' : '#f87171';
    
    doc.rect(40, currentY, 515, resultBoxHeight).fillAndStroke(bannerColor, bannerBorder);
    
    // Result details inside box
    doc.fontSize(16).fillColor(resultColor).font('Helvetica-Bold').text(diagnosis.predictionLabel, 50, currentY + 14);
    
    // The separator line inside the box
    doc.strokeColor(bannerBorder).lineWidth(1).moveTo(180, currentY + 5).lineTo(180, currentY + resultBoxHeight - 5).stroke();

    doc.fontSize(8.5).fillColor('#334155').font('Helvetica').text(
      isNormal
        ? 'No radiological evidence of pneumonia detected by AI.\nContinue standard clinical monitoring.'
        : 'AI detected indicators of pneumonia.\nClinical correlation and specific medical therapy recommended.',
      195, currentY + 12, { width: 350, lineGap: 2 }
    );

    currentY += resultBoxHeight + 15;

    // ═══════════════════════════════════════════════════
    // 3. AI ANALYSIS DETAILS & X-RAY IMAGE (2 Columns)
    // ═══════════════════════════════════════════════════
    doc.fontSize(10).fillColor('#0d9488').font('Helvetica-Bold').text('RADIOLOGICAL ANALYSIS', 40, currentY);
    currentY += 15;
    drawLine(doc, currentY, '#0d9488', 1);
    currentY += 10;

    const analysisStartY = currentY;

    // Draw Image (Right side)
    const imagePath = path.join(__dirname, '..', diagnosis.imagePath);
    let imageWidth = 200;
    if (fs.existsSync(imagePath)) {
      doc.image(imagePath, 355, currentY, { width: 200, height: 180, fit: [200, 180] });
      doc.fontSize(7).fillColor('#94a3b8').text('Input File: ' + diagnosis.originalFilename, 355, currentY + 185, { width: 200, align: 'center' });
    }

    // Left Side: AI Specs
    let leftY = currentY;
    leftY = printKeyValue(doc, 'Modality', 'Chest Radiograph (X-Ray)', 40, 120, leftY);
    leftY = printKeyValue(doc, 'AI Model', 'Custom CNN (PyTorch)', 40, 120, leftY);
    leftY = printKeyValue(doc, 'Prep Pipeline', 'Resize(224) > CenterCrop > Norm', 40, 120, leftY);
    leftY = printKeyValue(doc, 'Prediction', diagnosis.predictionLabel, 40, 120, leftY, resultColor, true);
    
    leftY += 15;

    // Recommendations (Left side)
    doc.fontSize(9).fillColor('#0f172a').font('Helvetica-Bold').text('Recommendations:', 40, leftY);
    leftY += 15;
    doc.fontSize(8.5).fillColor('#334155').font('Helvetica');
    const recs = isNormal
      ? ['1. No immediate intervention needed.', '2. Schedule follow-up if symptoms persist.', '3. Advise respiratory hygiene.']
      : ['1. Correlate with clinical history.', '2. Consider sputum culture/antibiotics.', '3. Follow-up imaging in 4 weeks.'];
    recs.forEach(r => {
      doc.text(r, 40, leftY);
      leftY += 12;
    });

    currentY = Math.max(leftY, analysisStartY + 200) + 10;

    // ═══════════════════════════════════════════════════
    // 4. CLINICAL NOTES & FOLLOW UP
    // ═══════════════════════════════════════════════════
    doc.fontSize(10).fillColor('#0d9488').font('Helvetica-Bold').text('CLINICAL PLAN', 40, currentY);
    currentY += 15;
    drawLine(doc, currentY, '#0d9488', 1);
    currentY += 10;

    if (diagnosis.notes) {
      doc.fontSize(8.5).fillColor('#64748b').text('Notes:', 40, currentY, { continued: false });
      doc.fillColor('#1e293b').text(diagnosis.notes, 75, currentY, { width: 480 });
      currentY = doc.y + 10;
    }

    if (diagnosis.followUpDate) {
      currentY = printKeyValue(doc, 'Scheduled Follow-Up', new Date(diagnosis.followUpDate).toLocaleDateString(), 40, 140, currentY, '#1e293b', true);
    }
    
    if(!diagnosis.notes && !diagnosis.followUpDate) {
       doc.fontSize(8.5).fillColor('#94a3b8').font('Helvetica-Oblique').text('No clinical notes or follow-up scheduled.', 40, currentY);
       currentY += 15;
    }

    // ═══════════════════════════════════════════════════
    // 5. DOCTOR SIGNATURE (Bottom aligned)
    // ═══════════════════════════════════════════════════
    let sigY = 700; // Force it near the bottom of the page
    doc.fontSize(8.5).fillColor('#334155').font('Helvetica');
    doc.text('Electronically signed by:', 350, sigY);
    sigY += 15;
    doc.font('Helvetica-Bold').text(`Dr. ${req.user.name}`, 350, sigY);
    sigY += 12;
    doc.font('Helvetica').text(`${req.user.specialization || 'General Physician'}`, 350, sigY);
    sigY += 12;
    doc.text(`Date: ${now.toLocaleDateString()}`, 350, sigY);
    
    // ═══════════════════════════════════════════════════
    // 6. DISCLAIMER FOOTER
    // ═══════════════════════════════════════════════════
    drawLine(doc, 765, '#e2e8f0', 0.5);
    doc.fontSize(6).fillColor('#94a3b8').font('Helvetica').text(
      'DISCLAIMER: This report is generated by an Artificial Intelligence model (LungAI). It is intended solely as an adjunctive decision-support tool. It does not replace professional medical judgment, nor has it been cleared by the FDA for standalone diagnosic use. The attending physician assumes full responsibility for all clinical decisions.', 
      40, 775, { width: 515, align: 'justify', lineGap: 1 }
    );

    // Mark report as generated
    diagnosis.reportGenerated = true;
    await diagnosis.save();

    doc.end();
  } catch (err) {
    console.error('Report generation error:', err);
    res.status(500).json({ error: 'Failed to generate report: ' + err.message });
  }
});

module.exports = router;
