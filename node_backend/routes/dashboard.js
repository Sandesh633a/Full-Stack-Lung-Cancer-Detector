const express = require('express');
const auth = require('../middleware/auth');
const Diagnosis = require('../models/Diagnosis');
const Patient = require('../models/Patient');
const router = express.Router();

// GET /api/dashboard/stats — Comprehensive analytics for the logged-in doctor
router.get('/stats', auth, async (req, res) => {
  try {
    const doctorId = req.user._id;

    // ─── Basic counts ───
    const [totalPatients, totalDiagnoses, totalReports] = await Promise.all([
      Patient.countDocuments({ doctor: doctorId }),
      Diagnosis.countDocuments({ doctor: doctorId }),
      Diagnosis.countDocuments({ doctor: doctorId, reportGenerated: true }),
    ]);

    // ─── Result breakdown ───
    const resultBreakdown = await Diagnosis.aggregate([
      { $match: { doctor: doctorId } },
      { $group: { _id: '$predictionLabel', count: { $sum: 1 } } },
    ]);
    const normalCount = resultBreakdown.find(r => r._id === 'Normal')?.count || 0;
    const pneumoniaCount = resultBreakdown.find(r => r._id === 'Pneumonia')?.count || 0;
    const detectionRate = totalDiagnoses > 0 ? ((pneumoniaCount / totalDiagnoses) * 100).toFixed(1) : 0;

    // ─── Daily scan counts for last 30 days ───
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyScans = await Diagnosis.aggregate([
      { $match: { doctor: doctorId, createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          total: { $sum: 1 },
          normal: { $sum: { $cond: [{ $eq: ['$predictionLabel', 'Normal'] }, 1, 0] } },
          pneumonia: { $sum: { $cond: [{ $eq: ['$predictionLabel', 'Pneumonia'] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // ─── Weekly scan trends (last 8 weeks) ───
    const eightWeeksAgo = new Date();
    eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56);

    const weeklyTrends = await Diagnosis.aggregate([
      { $match: { doctor: doctorId, createdAt: { $gte: eightWeeksAgo } } },
      {
        $group: {
          _id: { week: { $week: '$createdAt' }, year: { $year: '$createdAt' } },
          count: { $sum: 1 },
          normal: { $sum: { $cond: [{ $eq: ['$predictionLabel', 'Normal'] }, 1, 0] } },
          pneumonia: { $sum: { $cond: [{ $eq: ['$predictionLabel', 'Pneumonia'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.week': 1 } },
    ]);

    // ─── Monthly summary (last 6 months) ───
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlySummary = await Diagnosis.aggregate([
      { $match: { doctor: doctorId, createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
          count: { $sum: 1 },
          normal: { $sum: { $cond: [{ $eq: ['$predictionLabel', 'Normal'] }, 1, 0] } },
          pneumonia: { $sum: { $cond: [{ $eq: ['$predictionLabel', 'Pneumonia'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // ─── Patient gender distribution ───
    const genderDistribution = await Patient.aggregate([
      { $match: { doctor: doctorId } },
      { $group: { _id: '$gender', count: { $sum: 1 } } },
    ]);

    // ─── Patient age distribution ───
    const ageDistribution = await Patient.aggregate([
      { $match: { doctor: doctorId } },
      {
        $bucket: {
          groupBy: '$age',
          boundaries: [0, 18, 30, 45, 60, 75, 120],
          default: 'Unknown',
          output: { count: { $sum: 1 } },
        },
      },
    ]);

    // ─── Top patients by scan count ───
    const topPatients = await Patient.find({ doctor: doctorId })
      .sort('-totalScans')
      .limit(5)
      .select('name age gender totalScans lastVisit');

    // ─── Recent diagnoses (last 10) ───
    const recentDiagnoses = await Diagnosis.find({ doctor: doctorId })
      .populate('patient', 'name age gender')
      .sort('-createdAt')
      .limit(10);

    // ─── Upcoming follow-ups ───
    const upcomingFollowUps = await Diagnosis.find({
      doctor: doctorId,
      followUpDate: { $gte: new Date() },
    })
      .populate('patient', 'name age gender phone')
      .sort('followUpDate')
      .limit(10);

    // ─── Overdue follow-ups ───
    const overdueFollowUps = await Diagnosis.find({
      doctor: doctorId,
      followUpDate: { $lt: new Date(), $ne: null },
    })
      .populate('patient', 'name age gender phone')
      .sort('followUpDate')
      .limit(10);

    // ─── Scans today ───
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const scansToday = await Diagnosis.countDocuments({ doctor: doctorId, createdAt: { $gte: todayStart } });

    // ─── Scans this week ───
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const scansThisWeek = await Diagnosis.countDocuments({ doctor: doctorId, createdAt: { $gte: weekStart } });

    // ─── Patients with pneumonia (critical) ───
    const criticalCases = await Diagnosis.find({
      doctor: doctorId,
      predictionLabel: 'Pneumonia',
    })
      .populate('patient', 'name age gender phone')
      .sort('-createdAt')
      .limit(10);

    // ─── Recently added patients ───
    const recentPatients = await Patient.find({ doctor: doctorId })
      .sort('-createdAt')
      .limit(5)
      .select('name age gender totalScans createdAt');

    // ─── Avg scans per day (over last 30 days) ───
    const activeDays = dailyScans.length || 1;
    const avgScansPerDay = (totalDiagnoses > 0 ? (dailyScans.reduce((s, d) => s + d.total, 0) / activeDays) : 0).toFixed(1);

    // ─── Diagnosis w/ notes percentage ───
    const diagnosesWithNotes = await Diagnosis.countDocuments({ doctor: doctorId, notes: { $ne: '' } });
    const notesRate = totalDiagnoses > 0 ? ((diagnosesWithNotes / totalDiagnoses) * 100).toFixed(0) : 0;

    res.json({
      totalPatients,
      totalDiagnoses,
      totalReports,
      normalCount,
      pneumoniaCount,
      detectionRate,
      scansToday,
      scansThisWeek,
      avgScansPerDay,
      notesRate,
      diagnosesWithNotes,
      dailyScans,
      weeklyTrends,
      monthlySummary,
      genderDistribution,
      ageDistribution,
      topPatients,
      recentDiagnoses,
      recentPatients,
      upcomingFollowUps,
      overdueFollowUps,
      criticalCases,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
