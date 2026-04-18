import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Upload, Image, Loader2, CheckCircle2, AlertTriangle, RefreshCcw, Info, Trash2, Download, FileText, Users, ChevronRight, ChevronLeft, User, Phone, MapPin, Heart, Droplets, ClipboardList, Calendar } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const STEPS = ['Patient Information', 'Upload X-Ray', 'AI Analysis'];

export default function DiagnosePage() {
  const { user } = useAuth();
  const [step, setStep] = useState(0);

  // Patient form state
  const [patientForm, setPatientForm] = useState({
    name: '', age: '', gender: 'Male', phone: '', email: '',
    bloodGroup: '', address: '', medicalHistory: '', allergies: '', emergencyContact: '',
    symptoms: '', smokingHistory: 'No', weight: '', height: '',
  });
  const [existingPatients, setExistingPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [patientMode, setPatientMode] = useState('new'); // 'new' or 'existing'

  // Upload state
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  // Result state
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');

  useEffect(() => {
    api.get('/patients').then(res => setExistingPatients(res.data.patients)).catch(() => {});
  }, []);

  const handlePatientChange = (e) => setPatientForm({ ...patientForm, [e.target.name]: e.target.value });

  // Validate Step 1
  const canProceedToUpload = patientMode === 'existing'
    ? !!selectedPatientId
    : !!(patientForm.name && patientForm.age && patientForm.gender);

  // File upload handler
  const onDrop = useCallback((acceptedFiles) => {
    const f = acceptedFiles[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.bmp'] }, maxFiles: 1, multiple: false,
  });

  // Submit analysis
  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true); setError(null); setResult(null);
    setStep(2);

    try {
      let patientId = selectedPatientId;

      // Create new patient if in 'new' mode
      if (patientMode === 'new') {
        const patientRes = await api.post('/patients', patientForm);
        patientId = patientRes.data.patient._id;
      }

      const formData = new FormData();
      formData.append('file', file);
      if (patientId) formData.append('patientId', patientId);

      const res = await api.post('/diagnose', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Make sure the AI backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!result?.diagnosis?._id) return;
    try {
      await api.put(`/diagnose/${result.diagnosis._id}/notes`, { notes, followUpDate: followUpDate || undefined });
    } catch (err) { console.error(err); }
  };

  const handleDownloadReport = async () => {
    if (!result?.diagnosis?._id) return;
    try {
      if (notes || followUpDate) await handleSaveNotes();
      const res = await api.get(`/reports/${result.diagnosis._id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a'); a.href = url;
      a.download = `LungAI_Report_${result.diagnosis._id}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) { console.error('Report download failed:', err); }
  };

  const handleReset = () => {
    setStep(0); setFile(null); setPreview(null); setResult(null); setError(null);
    setNotes(''); setFollowUpDate(''); setSelectedPatientId(''); setPatientMode('new');
    setPatientForm({ name: '', age: '', gender: 'Male', phone: '', email: '', bloodGroup: '', address: '', medicalHistory: '', allergies: '', emergencyContact: '', symptoms: '', smokingHistory: 'No', weight: '', height: '' });
  };

  const predLabel = result?.prediction_label || result?.diagnosis?.predictionLabel;
  const isNormal = predLabel === 'Normal';

  const patientFields = [
    { name: 'name', label: 'Full Name *', type: 'text', icon: User, half: false, required: true },
    { name: 'age', label: 'Age *', type: 'number', icon: Calendar, half: true, required: true },
    { name: 'gender', label: 'Gender *', type: 'select', icon: Users, half: true, required: true, options: ['Male', 'Female', 'Other'] },
    { name: 'phone', label: 'Phone', type: 'tel', icon: Phone, half: true },
    { name: 'email', label: 'Email', type: 'email', icon: FileText, half: true },
    { name: 'bloodGroup', label: 'Blood Group', type: 'select', icon: Droplets, half: true, options: ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
    { name: 'smokingHistory', label: 'Smoking History', type: 'select', icon: Info, half: true, options: ['No', 'Former', 'Current'] },
    { name: 'weight', label: 'Weight (kg)', type: 'number', icon: Heart, half: true },
    { name: 'height', label: 'Height (cm)', type: 'number', icon: Heart, half: true },
    { name: 'address', label: 'Address', type: 'text', icon: MapPin, half: false },
    { name: 'symptoms', label: 'Current Symptoms', type: 'textarea', icon: ClipboardList, half: false },
    { name: 'medicalHistory', label: 'Medical History', type: 'textarea', icon: ClipboardList, half: false },
    { name: 'allergies', label: 'Known Allergies', type: 'text', icon: AlertTriangle, half: false },
    { name: 'emergencyContact', label: 'Emergency Contact', type: 'text', icon: Phone, half: false },
  ];

  return (
    <div className="relative z-10 flex flex-col min-h-screen pt-[100px] pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-grow">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <span className="inline-block px-3 py-1 rounded-full bg-teal-500/10 text-xs text-teal-400 font-medium uppercase tracking-widest mb-3">Clinical Workflow</span>
          <h1 className="text-3xl sm:text-4xl font-[Space_Grotesk] font-bold text-white mb-2">
            Patient <span className="gradient-text">Diagnosis</span>
          </h1>
          <p className="text-slate-400 text-sm">Dr. {user?.name} — Complete the workflow to generate an AI diagnosis report</p>
        </motion.div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-0 mb-10">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-center">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all ${i <= step ? 'bg-teal-500/15 text-teal-400 border border-teal-500/30' : 'bg-navy-800/60 text-slate-500 border border-slate-700/50'}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${i < step ? 'bg-teal-500 text-white' : i === step ? 'bg-teal-500/30 text-teal-300' : 'bg-slate-700 text-slate-400'}`}>
                  {i < step ? '✓' : i + 1}
                </span>
                <span className="hidden sm:inline">{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`w-8 h-px mx-1 ${i < step ? 'bg-teal-500/50' : 'bg-slate-700'}`} />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* ═══════════ STEP 1: Patient Information ═══════════ */}
          {step === 0 && (
            <motion.div key="step0" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}>
              <div className="glass-card rounded-2xl p-6 sm:p-8">
                <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                  <Users className="w-5 h-5 text-teal-400" /> Patient Information
                </h2>

                {/* Toggle: New vs Existing */}
                <div className="flex gap-3 mb-6">
                  <button onClick={() => setPatientMode('new')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${patientMode === 'new' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'bg-navy-800 text-slate-400 hover:text-white'}`}>
                    New Patient
                  </button>
                  <button onClick={() => setPatientMode('existing')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${patientMode === 'existing' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'bg-navy-800 text-slate-400 hover:text-white'}`}>
                    Existing Patient ({existingPatients.length})
                  </button>
                </div>

                {patientMode === 'existing' ? (
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Select Patient</label>
                    <select value={selectedPatientId} onChange={e => setSelectedPatientId(e.target.value)}
                      className="w-full px-4 py-3 bg-navy-900 border border-slate-700 rounded-xl text-white text-sm focus:border-teal-500 focus:outline-none">
                      <option value="">— Choose a patient —</option>
                      {existingPatients.map(p => <option key={p._id} value={p._id}>{p.name} — {p.age} yrs, {p.gender}</option>)}
                    </select>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-4">
                    {patientFields.map(f => (
                      <div key={f.name} className={f.half ? 'w-[calc(50%-8px)]' : 'w-full'}>
                        <label className="block text-xs text-slate-400 mb-1.5">{f.label}</label>
                        {f.type === 'select' ? (
                          <select name={f.name} value={patientForm[f.name]} onChange={handlePatientChange}
                            className="w-full px-3 py-2.5 bg-navy-900 border border-slate-700 rounded-xl text-white text-sm focus:border-teal-500 focus:outline-none">
                            {f.options.map(o => <option key={o} value={o}>{o || '— Select —'}</option>)}
                          </select>
                        ) : f.type === 'textarea' ? (
                          <textarea name={f.name} value={patientForm[f.name]} onChange={handlePatientChange} rows={2}
                            className="w-full px-3 py-2.5 bg-navy-900 border border-slate-700 rounded-xl text-white text-sm focus:border-teal-500 focus:outline-none resize-none placeholder:text-slate-600" />
                        ) : (
                          <input type={f.type} name={f.name} value={patientForm[f.name]} onChange={handlePatientChange}
                            required={f.required}
                            className="w-full px-3 py-2.5 bg-navy-900 border border-slate-700 rounded-xl text-white text-sm focus:border-teal-500 focus:outline-none placeholder:text-slate-600" />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-6 flex justify-end">
                  <button onClick={() => setStep(1)} disabled={!canProceedToUpload}
                    className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-teal-500/25 transition-all flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
                    Proceed to Upload <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ═══════════ STEP 2: Upload X-Ray ═══════════ */}
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}>
              <div className="grid lg:grid-cols-2 gap-8">
                {/* Upload area */}
                <div className="glass-card rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Image className="w-5 h-5 text-teal-400" /> Upload Chest X-Ray
                  </h3>

                  {!preview ? (
                    <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-14 text-center cursor-pointer transition-all duration-400 relative overflow-hidden group ${isDragActive ? 'border-teal-400 bg-teal-500/10 scale-[1.02]' : 'border-slate-600 hover:border-teal-400/50 hover:bg-teal-500/5'}`}>
                      <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <input {...getInputProps()} />
                      <div className="w-16 h-16 mx-auto rounded-full bg-navy-800/80 border border-slate-700 flex items-center justify-center mb-5 group-hover:bg-teal-500/10 group-hover:border-teal-500/30 transition-colors">
                        <Upload className="w-7 h-7 text-slate-400 group-hover:text-teal-400 transition-colors" />
                      </div>
                      <p className="text-slate-200 font-medium mb-2 drop-shadow-sm relative">Drag & drop X-ray image here</p>
                      <p className="text-xs text-slate-500 relative">JPEG, PNG, BMP — Max 20MB</p>
                    </div>
                  ) : (
                    <div>
                      <div className="relative overflow-hidden rounded-2xl bg-navy-900">
                        <img src={preview} alt="Uploaded X-ray" className="w-full h-64 object-contain" />
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Image className="w-4 h-4 text-teal-400" />
                          <div>
                            <p className="text-sm text-white font-medium truncate max-w-[180px]">{file.name}</p>
                            <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                          </div>
                        </div>
                        <button onClick={() => { setFile(null); setPreview(null); }} className="p-2 rounded-lg bg-navy-800 text-slate-500 hover:text-rose-400 transition-all">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Disclaimer */}
                  <div className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-navy-900/50 border border-slate-800">
                    <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-500 leading-relaxed">AI analysis is a decision-support tool. Always apply clinical judgement before arriving at a final diagnosis.</p>
                  </div>
                </div>

                {/* Patient summary card */}
                <div className="glass-card rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Patient Summary</h3>
                  {patientMode === 'existing' ? (
                    (() => {
                      const p = existingPatients.find(p => p._id === selectedPatientId);
                      return p ? (
                        <div className="space-y-3">
                          {[['Name', p.name], ['Age', `${p.age} years`], ['Gender', p.gender], ['Blood Group', p.bloodGroup], ['Phone', p.phone], ['Previous Scans', p.totalScans]].filter(([,v]) => v).map(([k,v]) => (
                            <div key={k} className="flex justify-between text-sm border-b border-slate-800 pb-2">
                              <span className="text-slate-500">{k}</span>
                              <span className="text-white font-medium">{v}</span>
                            </div>
                          ))}
                        </div>
                      ) : <p className="text-slate-500 text-sm">No patient selected.</p>;
                    })()
                  ) : (
                    <div className="space-y-3">
                      {[['Name', patientForm.name], ['Age', patientForm.age ? `${patientForm.age} years` : ''], ['Gender', patientForm.gender], ['Blood Group', patientForm.bloodGroup], ['Smoking', patientForm.smokingHistory], ['Symptoms', patientForm.symptoms]].filter(([,v]) => v).map(([k,v]) => (
                        <div key={k} className="flex justify-between text-sm border-b border-slate-800 pb-2">
                          <span className="text-slate-500">{k}</span>
                          <span className="text-white font-medium text-right max-w-[60%]">{v}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-6 text-xs text-slate-600">
                    <p>Attending Physician: Dr. {user?.name}</p>
                    <p>Date: {new Date().toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <div className="mt-6 flex justify-between">
                <button onClick={() => setStep(0)}
                  className="px-5 py-3 bg-navy-800 text-slate-400 font-medium rounded-xl hover:bg-navy-700 hover:text-white transition-all flex items-center gap-2">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button onClick={handleAnalyze} disabled={!file}
                  className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-teal-500/25 transition-all flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
                  <Upload className="w-4 h-4" /> Run AI Analysis
                </button>
              </div>
            </motion.div>
          )}

          {/* ═══════════ STEP 3: Results ═══════════ */}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}>
              <div className="glass-card rounded-2xl p-6 sm:p-8 min-h-[400px]">
                {loading && (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full border-2 border-navy-700 flex items-center justify-center">
                        <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
                      </div>
                      <div className="absolute inset-0 rounded-full border-2 border-teal-400/30 animate-ping" />
                    </div>
                    <p className="text-slate-400 font-medium mt-6">Processing X-ray through AI model...</p>
                    <p className="text-xs text-slate-600 mt-1">Creating patient record and analyzing the image</p>
                  </div>
                )}

                {error && (
                  <div className="flex flex-col items-center justify-center py-16">
                    <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center mb-4">
                      <AlertTriangle className="w-8 h-8 text-rose-400" />
                    </div>
                    <p className="text-rose-400 font-semibold mb-2">Analysis Error</p>
                    <p className="text-xs text-slate-500 text-center max-w-xs mb-6">{error}</p>
                    <button onClick={() => { setStep(1); setError(null); }} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-800 text-slate-400 hover:text-white text-sm transition-all">
                      <RefreshCcw className="w-4 h-4" /> Go Back & Retry
                    </button>
                  </div>
                )}

                {result && (
                  <div className="grid lg:grid-cols-2 gap-8">
                    {/* Result Panel */}
                    <div className="flex flex-col items-center justify-center text-center">
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.4 }}
                        className={`w-24 h-24 rounded-full flex items-center justify-center mb-5 ${isNormal ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}>
                        {isNormal ? <CheckCircle2 className="w-12 h-12 text-emerald-400" /> : <AlertTriangle className="w-12 h-12 text-rose-400" />}
                      </motion.div>

                      <h2 className={`text-3xl font-[Space_Grotesk] font-bold mb-2 ${isNormal ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {predLabel}
                      </h2>

                      <p className="text-sm text-slate-400 max-w-sm mb-6">
                        {isNormal
                          ? 'The AI model did not detect radiological signs of pneumonia in this chest X-ray.'
                          : 'The AI model has detected potential indicators of pneumonia. Clinical correlation is recommended.'}
                      </p>

                      <div className="w-full glass rounded-xl p-4 text-left space-y-2">
                        <div className="flex justify-between text-sm"><span className="text-slate-500">Prediction</span><span className="text-white font-medium">{predLabel}</span></div>
                        <div className="flex justify-between text-sm"><span className="text-slate-500">Model</span><span className="text-white font-medium">Custom CNN (PyTorch)</span></div>
                        <div className="flex justify-between text-sm"><span className="text-slate-500">Patient</span><span className="text-white font-medium">{result.diagnosis?.patient?.name || patientForm.name}</span></div>
                        <div className="flex justify-between text-sm"><span className="text-slate-500">Analyzed</span><span className="text-white font-medium">{new Date().toLocaleString()}</span></div>
                      </div>
                    </div>

                    {/* Notes, Follow-up, Report */}
                    <div className="flex flex-col gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1.5">Clinical Notes</label>
                        <textarea placeholder="Add your clinical observations, differential diagnosis, recommended next steps..." value={notes} onChange={e => setNotes(e.target.value)} rows={4}
                          className="w-full px-3 py-2.5 bg-navy-900 border border-slate-700 rounded-xl text-white text-sm focus:border-teal-500 focus:outline-none resize-none placeholder:text-slate-600" />
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1.5">Schedule Follow-up</label>
                        <input type="date" value={followUpDate} onChange={e => setFollowUpDate(e.target.value)}
                          className="w-full px-3 py-2.5 bg-navy-900 border border-slate-700 rounded-xl text-white text-sm focus:border-teal-500 focus:outline-none" />
                      </div>

                      <button onClick={handleSaveNotes}
                        className="w-full py-2.5 bg-navy-800 text-teal-400 text-sm rounded-xl hover:bg-navy-700 transition-all flex items-center justify-center gap-2 border border-slate-700">
                        <FileText className="w-4 h-4" /> Save Notes
                      </button>

                      <button onClick={handleDownloadReport}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-sm font-semibold hover:shadow-lg hover:shadow-teal-500/25 transition-all flex items-center justify-center gap-2">
                        <Download className="w-4 h-4" /> Download PDF Report
                      </button>

                      <button onClick={handleReset}
                        className="w-full py-2.5 rounded-xl bg-navy-800 text-slate-400 hover:text-white hover:bg-navy-700 transition-all text-sm font-medium flex items-center justify-center gap-2 border border-slate-700">
                        <RefreshCcw className="w-4 h-4" /> New Diagnosis
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
