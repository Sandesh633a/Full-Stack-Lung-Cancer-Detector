import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity, Users, BarChart3, ShieldCheck, Clock, ChevronRight, AlertTriangle,
  CheckCircle2, Calendar, TrendingUp, FileText, Heart, Stethoscope, Download,
  Bell, AlertCircle, UserPlus, ClipboardList, PieChart, Zap, Target, Brain,
  ArrowUpRight, ArrowDownRight, Phone, Eye, User,
} from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const AGE_LABELS = { 0: '0-17', 18: '18-29', 30: '30-44', 45: '45-59', 60: '60-74', 75: '75+' };

// Mini bar chart component
function MiniBarChart({ data, maxVal, colorNormal = 'bg-emerald-500', colorPneumonia = 'bg-rose-500' }) {
  const max = maxVal || Math.max(...data.map(d => d.total), 1);
  return (
    <div className="flex items-end gap-1 h-24">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-0.5" title={`${d.label}: ${d.total} scans`}>
          <div className="w-full flex flex-col-reverse gap-px" style={{ height: '80px' }}>
            <div className={`${colorNormal} rounded-t-sm opacity-80`} style={{ height: `${(d.normal / max) * 80}px` }} />
            <div className={`${colorPneumonia} rounded-t-sm opacity-80`} style={{ height: `${(d.pneumonia / max) * 80}px` }} />
          </div>
          <span className="text-[8px] text-slate-600 truncate w-full text-center">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

// Donut chart
function DonutChart({ segments, size = 120, thickness = 18 }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#1e293b" strokeWidth={thickness} />
        {segments.map((seg, i) => {
          const dash = (seg.value / total) * circumference;
          const el = (
            <circle key={i} cx={size / 2} cy={size / 2} r={radius} fill="none"
              stroke={seg.color} strokeWidth={thickness}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset} strokeLinecap="round" className="transition-all duration-700" />
          );
          offset += dash;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-white">{total}</span>
        <span className="text-[9px] text-slate-500">Total</span>
      </div>
    </div>
  );
}

// Progress bar
function ProgressBar({ label, value, max, color = 'bg-teal-500', suffix = '' }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-slate-500 w-16 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-navy-800 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full ${color} rounded-full`} />
      </div>
      <span className="text-xs text-white font-medium w-10 text-right">{value}{suffix}</span>
    </div>
  );
}

// Stat card
function StatCard({ icon: Icon, label, value, sub, color, trend }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-5 relative overflow-hidden group hover:border-teal-500/20 transition-all">
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-teal-500/5 to-transparent rounded-bl-full" />
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-lg`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <p className="text-2xl font-[Space_Grotesk] font-bold text-white">{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
      {sub && <p className="text-[10px] text-slate-600 mt-1">{sub}</p>}
      {trend !== undefined && (
        <div className={`absolute top-4 right-4 flex items-center gap-0.5 text-[10px] font-medium ${trend >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
          {trend >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {Math.abs(trend)}%
        </div>
      )}
    </motion.div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const dailyChartData = useMemo(() => {
    if (!stats?.dailyScans) return [];
    return stats.dailyScans.slice(-14).map(d => ({
      label: new Date(d._id).toLocaleDateString('en', { day: 'numeric', month: 'short' }),
      total: d.total, normal: d.normal, pneumonia: d.pneumonia,
    }));
  }, [stats]);

  const monthlyChartData = useMemo(() => {
    if (!stats?.monthlySummary) return [];
    return stats.monthlySummary.map(d => ({
      label: MONTH_NAMES[d._id.month - 1],
      total: d.count, normal: d.normal, pneumonia: d.pneumonia,
    }));
  }, [stats]);

  const genderData = useMemo(() => {
    if (!stats?.genderDistribution) return [];
    const colors = { Male: '#3b82f6', Female: '#ec4899', Other: '#8b5cf6' };
    return stats.genderDistribution.map(g => ({ label: g._id, value: g.count, color: colors[g._id] || '#6b7280' }));
  }, [stats]);

  const ageData = useMemo(() => {
    if (!stats?.ageDistribution) return [];
    return stats.ageDistribution.map(a => ({ label: AGE_LABELS[a._id] || a._id, count: a.count }));
  }, [stats]);

  if (loading) return (
    <div className="relative z-10 min-h-screen flex items-center justify-center pt-20">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Loading your clinical dashboard...</p>
      </div>
    </div>
  );

  const s = stats || {};

  return (
    <div className="relative z-10 min-h-screen pt-[100px] pb-24">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* HEADER                                                     */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-[Space_Grotesk] font-bold text-white mb-1">
              Clinical <span className="gradient-text">Dashboard</span>
            </h1>
            <p className="text-slate-400 text-sm">Welcome back, Dr. {user?.name} • {new Date().toLocaleDateString('en', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div className="flex gap-3">
            <Link to="/diagnose" className="px-5 py-2.5 bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-teal-500/25 transition-all flex items-center gap-2">
              <Zap className="w-4 h-4" /> New Diagnosis
            </Link>
            <Link to="/patients" className="px-5 py-2.5 bg-navy-800 text-slate-300 text-sm font-medium rounded-xl hover:bg-navy-700 transition-all flex items-center gap-2 border border-slate-700">
              <UserPlus className="w-4 h-4" /> Add Patient
            </Link>
          </div>
        </motion.div>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* TOP STAT CARDS (8 cards)                                   */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-4 gap-4 mb-8">
          <StatCard icon={Users} label="Total Patients" value={s.totalPatients || 0} color="from-teal-500 to-cyan-500" sub="Registered in your practice" />
          <StatCard icon={Activity} label="Total Scans" value={s.totalDiagnoses || 0} color="from-cyan-500 to-blue-500" sub={`${s.scansToday || 0} today • ${s.scansThisWeek || 0} this week`} />
          <StatCard icon={CheckCircle2} label="Normal Results" value={s.normalCount || 0} color="from-emerald-500 to-teal-500" sub={`${s.totalDiagnoses > 0 ? ((s.normalCount / s.totalDiagnoses) * 100).toFixed(0) : 0}% of all scans`} />
          <StatCard icon={AlertTriangle} label="Pneumonia Detected" value={s.pneumoniaCount || 0} color="from-rose-500 to-pink-500" sub={`Detection rate: ${s.detectionRate || 0}%`} />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-4 gap-4 mb-8">
          <StatCard icon={FileText} label="Reports Generated" value={s.totalReports || 0} color="from-violet-500 to-purple-500" />
          <StatCard icon={Zap} label="Scans Today" value={s.scansToday || 0} color="from-amber-500 to-orange-500" sub={`Avg: ${s.avgScansPerDay || 0}/day`} />
          <StatCard icon={ClipboardList} label="Notes Documented" value={s.diagnosesWithNotes || 0} color="from-sky-500 to-blue-500" sub={`${s.notesRate || 0}% documentation rate`} />
          <StatCard icon={Calendar} label="Pending Follow-ups" value={(s.upcomingFollowUps?.length || 0) + (s.overdueFollowUps?.length || 0)} color="from-amber-400 to-yellow-500" sub={`${s.overdueFollowUps?.length || 0} overdue`} />
        </div>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* SCAN ACTIVITY + DIAGNOSIS DISTRIBUTION (Row)               */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Daily scan chart - 2 cols */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="lg:col-span-2 glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-teal-400" /> Scan Activity (Last 14 Days)
              </h2>
              <div className="flex items-center gap-3 text-[10px]">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Normal</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" /> Pneumonia</span>
              </div>
            </div>
            {dailyChartData.length > 0 ? (
              <MiniBarChart data={dailyChartData} />
            ) : (
              <div className="h-24 flex items-center justify-center"><p className="text-xs text-slate-600">No scan data yet. Start diagnosing to see trends.</p></div>
            )}
          </motion.div>

          {/* Diagnosis donut */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="glass-card rounded-2xl p-6 flex flex-col items-center">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2 self-start">
              <PieChart className="w-4 h-4 text-teal-400" /> Diagnosis Distribution
            </h2>
            <DonutChart segments={[
              { value: s.normalCount || 0, color: '#10b981' },
              { value: s.pneumoniaCount || 0, color: '#f43f5e' },
            ]} />
            <div className="flex gap-4 mt-4 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Normal ({s.normalCount || 0})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Pneumonia ({s.pneumoniaCount || 0})</span>
            </div>
          </motion.div>
        </div>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* MONTHLY TRENDS + PATIENT DEMOGRAPHICS (Row)                */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Monthly chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="lg:col-span-2 glass-card rounded-2xl p-6">
            <h2 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-teal-400" /> Monthly Scan Summary (Last 6 Months)
            </h2>
            {monthlyChartData.length > 0 ? (
              <MiniBarChart data={monthlyChartData} />
            ) : (
              <div className="h-24 flex items-center justify-center"><p className="text-xs text-slate-600">No monthly data available yet.</p></div>
            )}
          </motion.div>

          {/* Gender + Age Distribution */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="glass-card rounded-2xl p-6">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <Users className="w-4 h-4 text-teal-400" /> Patient Demographics
            </h2>

            {/* Gender donut */}
            {genderData.length > 0 && (
              <div className="flex items-center justify-center mb-4">
                <DonutChart segments={genderData} size={100} thickness={14} />
              </div>
            )}
            <div className="flex justify-center gap-3 mb-4 text-[10px]">
              {genderData.map(g => (
                <span key={g.label} className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: g.color }} /> {g.label} ({g.value})
                </span>
              ))}
            </div>

            {/* Age distribution bars */}
            <h3 className="text-xs text-slate-500 mb-2 mt-2">Age Distribution</h3>
            <div className="space-y-2">
              {ageData.map(a => (
                <ProgressBar key={a.label} label={a.label} value={a.count} max={Math.max(...ageData.map(x => x.count), 1)} color="bg-cyan-500" />
              ))}
              {ageData.length === 0 && <p className="text-xs text-slate-600 text-center py-2">No patient data</p>}
            </div>
          </motion.div>
        </div>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* CRITICAL CASES (Pneumonia) + OVERDUE FOLLOW-UPS (Row)      */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Critical cases */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="glass-card rounded-2xl p-6 border-rose-500/10">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400" /> Critical Cases — Pneumonia Detected
            </h2>
            {s.criticalCases?.length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {s.criticalCases.map((d, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-rose-500/5 border border-rose-500/10">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                      <div>
                        <p className="text-sm text-white font-medium">{d.patient?.name || 'Unlinked'}</p>
                        <p className="text-[10px] text-slate-500">{d.patient?.age} yrs, {d.patient?.gender} • {new Date(d.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    {d.patient?.phone && <span className="text-[10px] text-slate-500 flex items-center gap-1"><Phone className="w-3 h-3" />{d.patient.phone}</span>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center py-8 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500/40 mb-2" />
                <p className="text-xs text-slate-500">No pneumonia cases detected yet.</p>
              </div>
            )}
          </motion.div>

          {/* Overdue follow-ups */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
            className="glass-card rounded-2xl p-6 border-amber-500/10">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400 animate-pulse" /> Overdue Follow-ups
            </h2>
            {s.overdueFollowUps?.length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {s.overdueFollowUps.map((d, i) => {
                  const daysOverdue = Math.floor((new Date() - new Date(d.followUpDate)) / (1000 * 60 * 60 * 24));
                  return (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                      <div>
                        <p className="text-sm text-white font-medium">{d.patient?.name || 'Unknown'}</p>
                        <p className="text-[10px] text-slate-500">Due: {new Date(d.followUpDate).toLocaleDateString()}</p>
                      </div>
                      <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 px-2 py-1 rounded-lg">{daysOverdue}d overdue</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center py-8 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500/40 mb-2" />
                <p className="text-xs text-slate-500">No overdue follow-ups. All clear!</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* RECENT DIAGNOSES + UPCOMING FOLLOW-UPS (Row)               */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Recent diagnoses */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-teal-400" /> Recent Diagnoses
              </h2>
              <Link to="/history" className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1">View All <ChevronRight className="w-3 h-3" /></Link>
            </div>
            {s.recentDiagnoses?.length > 0 ? (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {s.recentDiagnoses.map((d, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-navy-900/50 border border-slate-800 hover:border-teal-500/20 transition-all">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${d.predictionLabel === 'Normal' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      <div>
                        <p className="text-sm text-white font-medium">{d.patient?.name || 'Unlinked Patient'}</p>
                        <p className="text-[10px] text-slate-500">{d.patient?.age} yrs • {new Date(d.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${d.predictionLabel === 'Normal' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                      {d.predictionLabel}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-600 text-center py-8">No diagnoses yet. Start analyzing X-rays.</p>
            )}
          </motion.div>

          {/* Upcoming follow-ups */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
            className="glass-card rounded-2xl p-6">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-400" /> Upcoming Follow-ups
            </h2>
            {s.upcomingFollowUps?.length > 0 ? (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {s.upcomingFollowUps.map((d, i) => {
                  const daysUntil = Math.max(0, Math.floor((new Date(d.followUpDate) - new Date()) / (1000 * 60 * 60 * 24)));
                  return (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-navy-900/50 border border-slate-800">
                      <div>
                        <p className="text-sm text-white font-medium">{d.patient?.name || 'Unknown'}</p>
                        <p className="text-[10px] text-slate-500">{d.followUpNotes || 'No notes'}</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${daysUntil <= 2 ? 'bg-amber-400/10 text-amber-400' : 'bg-teal-500/10 text-teal-400'}`}>
                          {daysUntil === 0 ? 'Today' : `In ${daysUntil}d`}
                        </span>
                        <p className="text-[9px] text-slate-600 mt-0.5">{new Date(d.followUpDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-600 text-center py-8">No scheduled follow-ups.</p>
            )}
          </motion.div>
        </div>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* TOP PATIENTS + RECENTLY ADDED PATIENTS (Row)               */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Top patients by scans */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            className="glass-card rounded-2xl p-6">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <Target className="w-4 h-4 text-teal-400" /> Most Frequent Patients
            </h2>
            {s.topPatients?.length > 0 ? (
              <div className="space-y-3">
                {s.topPatients.map((p, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-gradient-to-br from-teal-500/20 to-cyan-500/10 flex items-center justify-center text-[10px] font-bold text-teal-400 border border-teal-500/20 shrink-0">
                      {i + 1}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-white font-medium">{p.name}</p>
                        <span className="text-xs text-slate-400">{p.totalScans} scans</span>
                      </div>
                      <p className="text-[10px] text-slate-600">{p.age} yrs, {p.gender} {p.lastVisit ? `• Last: ${new Date(p.lastVisit).toLocaleDateString()}` : ''}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-600 text-center py-6">No patients registered yet.</p>
            )}
          </motion.div>

          {/* Recently added patients */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}
            className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-teal-400" /> Recently Added Patients
              </h2>
              <Link to="/patients" className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1">Manage <ChevronRight className="w-3 h-3" /></Link>
            </div>
            {s.recentPatients?.length > 0 ? (
              <div className="space-y-2">
                {s.recentPatients.map((p, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-navy-900/50 border border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500/20 to-cyan-500/10 flex items-center justify-center border border-teal-500/20">
                        <span className="text-teal-400 font-semibold text-xs">{p.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="text-sm text-white font-medium">{p.name}</p>
                        <p className="text-[10px] text-slate-500">{p.age} yrs, {p.gender}</p>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-600">{new Date(p.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-600 text-center py-6">No patients yet.</p>
            )}
          </motion.div>
        </div>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* CLINICAL PERFORMANCE METRICS                               */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          className="glass-card rounded-2xl p-6 mb-8">
          <h2 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
            <Brain className="w-4 h-4 text-teal-400" /> Clinical Performance Metrics
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="relative w-20 h-20 mx-auto mb-2">
                <svg className="w-20 h-20 -rotate-90">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#1e293b" strokeWidth="6" />
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#14b8a6" strokeWidth="6"
                    strokeDasharray={`${(s.notesRate || 0) / 100 * 213.6} 213.6`} strokeLinecap="round" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">{s.notesRate || 0}%</span>
              </div>
              <p className="text-xs text-slate-500">Documentation Rate</p>
              <p className="text-[10px] text-slate-600 mt-0.5">Notes added per scan</p>
            </div>
            <div className="text-center">
              <div className="relative w-20 h-20 mx-auto mb-2">
                <svg className="w-20 h-20 -rotate-90">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#1e293b" strokeWidth="6" />
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#f43f5e" strokeWidth="6"
                    strokeDasharray={`${(s.detectionRate || 0) / 100 * 213.6} 213.6`} strokeLinecap="round" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">{s.detectionRate || 0}%</span>
              </div>
              <p className="text-xs text-slate-500">Pneumonia Detection Rate</p>
              <p className="text-[10px] text-slate-600 mt-0.5">Positive cases proportion</p>
            </div>
            <div className="text-center">
              <div className="relative w-20 h-20 mx-auto mb-2">
                <svg className="w-20 h-20 -rotate-90">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#1e293b" strokeWidth="6" />
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#8b5cf6" strokeWidth="6"
                    strokeDasharray={`${s.totalDiagnoses > 0 ? (s.totalReports / s.totalDiagnoses) * 213.6 : 0} 213.6`} strokeLinecap="round" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">{s.totalDiagnoses > 0 ? ((s.totalReports / s.totalDiagnoses) * 100).toFixed(0) : 0}%</span>
              </div>
              <p className="text-xs text-slate-500">Report Generation Rate</p>
              <p className="text-[10px] text-slate-600 mt-0.5">PDF reports per diagnosis</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-[Space_Grotesk] font-bold text-white mb-1">{s.avgScansPerDay || 0}</p>
              <p className="text-xs text-slate-500">Avg Scans/Day</p>
              <p className="text-[10px] text-slate-600 mt-0.5">Over the last 30 days</p>
              <div className="mt-3 flex justify-center gap-2">
                <div className="text-center">
                  <p className="text-lg font-bold text-emerald-400">{s.normalCount || 0}</p>
                  <p className="text-[9px] text-slate-600">Normal</p>
                </div>
                <div className="w-px h-8 bg-slate-700" />
                <div className="text-center">
                  <p className="text-lg font-bold text-rose-400">{s.pneumoniaCount || 0}</p>
                  <p className="text-[9px] text-slate-600">Pneumonia</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* QUICK ACTIONS BAR                                          */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          {[
            { label: 'New Scan', path: '/diagnose', icon: Activity, color: 'from-teal-500 to-cyan-500' },
            { label: 'All Patients', path: '/patients', icon: Users, color: 'from-cyan-500 to-blue-500' },
            { label: 'Scan History', path: '/history', icon: Clock, color: 'from-blue-500 to-violet-500' },
            { label: 'How It Works', path: '/how-it-works', icon: Brain, color: 'from-violet-500 to-purple-500' },
            { label: 'About LungAI', path: '/about', icon: ShieldCheck, color: 'from-emerald-500 to-teal-500' },
            { label: 'Add Patient', path: '/patients', icon: UserPlus, color: 'from-amber-500 to-orange-500' },
          ].map((a, i) => (
            <Link key={i} to={a.path}
              className="glass-card rounded-xl p-4 flex flex-col items-center gap-2 hover:border-teal-500/30 transition-all group text-center">
              <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${a.color} flex items-center justify-center group-hover:scale-110 transition-transform shadow-md`}>
                <a.icon className="w-4 h-4 text-white" />
              </div>
              <span className="text-[11px] text-slate-400 font-medium">{a.label}</span>
            </Link>
          ))}
        </motion.div>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* SYSTEM INFO + DOCTOR PROFILE (Row)                         */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Doctor Profile */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
            className="glass-card rounded-2xl p-6">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-teal-400" /> Doctor Profile
            </h2>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center text-white text-xl font-bold shadow-lg">
                {user?.name?.charAt(0)}
              </div>
              <div>
                <p className="text-lg text-white font-semibold">Dr. {user?.name}</p>
                <p className="text-xs text-slate-400">{user?.specialization || 'General Physician'}</p>
                <p className="text-[10px] text-slate-600">{user?.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="text-center p-3 rounded-xl bg-navy-900/50 border border-slate-800">
                <p className="text-lg font-bold text-white">{s.totalPatients || 0}</p>
                <p className="text-[10px] text-slate-500">Patients</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-navy-900/50 border border-slate-800">
                <p className="text-lg font-bold text-white">{s.totalDiagnoses || 0}</p>
                <p className="text-[10px] text-slate-500">Scans</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-navy-900/50 border border-slate-800">
                <p className="text-lg font-bold text-white">{s.totalReports || 0}</p>
                <p className="text-[10px] text-slate-500">Reports</p>
              </div>
            </div>
          </motion.div>

          {/* System Status */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 }}
            className="glass-card rounded-2xl p-6">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-400" /> System Status
            </h2>
            <div className="space-y-3">
              {[
                { label: 'AI Model', status: 'Custom 9-layer CNN (PyTorch)', online: true, detail: 'Binary: Normal vs Pneumonia' },
                { label: 'Image Processing', status: 'Resize(224) → CenterCrop → Normalize', online: true, detail: 'ImageNet statistics' },
                { label: 'Database', status: 'MongoDB Atlas', online: true, detail: 'Cloud-hosted, encrypted' },
                { label: 'Node Backend', status: 'Express.js REST API', online: true, detail: 'JWT Auth, CORS enabled' },
                { label: 'Python Backend', status: 'FastAPI + Uvicorn', online: true, detail: 'Port 8001' },
                { label: 'Report Engine', status: 'PDFKit v0.15', online: true, detail: 'A4 clinical reports' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-navy-900/50">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${item.online ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                    <div>
                      <p className="text-xs text-white font-medium">{item.label}</p>
                      <p className="text-[9px] text-slate-600">{item.detail}</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400">{item.status}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* AI MODEL INFORMATION                                       */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}
          className="glass-card rounded-2xl p-6 mb-8">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <Brain className="w-4 h-4 text-teal-400" /> AI Model Specifications
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Architecture', value: 'Custom CNN', sub: '9 Conv Blocks + GAP + FC' },
              { label: 'Framework', value: 'PyTorch', sub: 'With torchvision transforms' },
              { label: 'Input Size', value: '224 × 224 px', sub: 'RGB, CenterCrop + Normalize' },
              { label: 'Classes', value: '2 (Binary)', sub: 'Normal | Pneumonia' },
              { label: 'Activation', value: 'ReLU + Sigmoid', sub: 'BatchNorm after each conv' },
              { label: 'Training Data', value: 'Clinical X-rays', sub: 'Curated chest radiographs' },
              { label: 'Normalization', value: 'ImageNet Stats', sub: 'μ=[.485,.456,.406]' },
              { label: 'Pooling', value: 'Global Avg Pool', sub: 'Robust feature extraction' },
            ].map((s, i) => (
              <div key={i} className="p-3 rounded-xl bg-navy-900/50 border border-slate-800">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">{s.label}</p>
                <p className="text-sm text-white font-semibold mt-0.5">{s.value}</p>
                <p className="text-[9px] text-slate-600 mt-0.5">{s.sub}</p>
              </div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  );
}
