import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Search, X, Trash2, Edit3, Phone, Mail as MailIcon } from 'lucide-react';
import api from '../utils/api';

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', age: '', gender: 'Male', phone: '', email: '', bloodGroup: '', address: '', medicalHistory: '', allergies: '', emergencyContact: '' });

  const fetchPatients = () => {
    api.get('/patients', { params: { search } })
      .then(res => setPatients(res.data.patients))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPatients(); }, [search]);

  const resetForm = () => { setForm({ name: '', age: '', gender: 'Male', phone: '', email: '', bloodGroup: '', address: '', medicalHistory: '', allergies: '', emergencyContact: '' }); setEditId(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/patients/${editId}`, form);
      } else {
        await api.post('/patients', form);
      }
      setShowModal(false); resetForm(); fetchPatients();
    } catch (err) { console.error(err); }
  };

  const handleEdit = (p) => {
    setForm({ name: p.name, age: p.age, gender: p.gender, phone: p.phone || '', email: p.email || '', bloodGroup: p.bloodGroup || '', address: p.address || '', medicalHistory: p.medicalHistory || '', allergies: p.allergies || '', emergencyContact: p.emergencyContact || '' });
    setEditId(p._id); setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this patient?')) return;
    await api.delete(`/patients/${id}`);
    fetchPatients();
  };

  const fields = [
    { name: 'name', label: 'Full Name', type: 'text', required: true, half: false },
    { name: 'age', label: 'Age', type: 'number', required: true, half: true },
    { name: 'gender', label: 'Gender', type: 'select', required: true, half: true, options: ['Male', 'Female', 'Other'] },
    { name: 'phone', label: 'Phone', type: 'tel', half: true },
    { name: 'email', label: 'Email', type: 'email', half: true },
    { name: 'bloodGroup', label: 'Blood Group', type: 'text', half: true },
    { name: 'emergencyContact', label: 'Emergency Contact', type: 'text', half: true },
    { name: 'address', label: 'Address', type: 'text', half: false },
    { name: 'medicalHistory', label: 'Medical History', type: 'textarea', half: false },
    { name: 'allergies', label: 'Allergies', type: 'text', half: false },
  ];

  return (
    <div className="relative z-10 min-h-screen pt-[120px] pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-[Space_Grotesk] font-bold text-white mb-1">
              <span className="gradient-text">Patient</span> Records
            </h1>
            <p className="text-slate-400 text-sm">{patients.length} patients registered</p>
          </div>
          <button onClick={() => { resetForm(); setShowModal(true); }}
            className="px-5 py-2.5 bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-teal-500/25 transition-all flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Patient
          </button>
        </motion.div>

        {/* Search */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="mb-6 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search patients by name, phone, or email..."
            className="w-full pl-11 pr-4 py-3 bg-navy-900 border border-slate-700 rounded-xl text-white text-sm focus:border-teal-500 focus:outline-none transition-colors placeholder:text-slate-600" />
        </motion.div>

        {/* Patient List */}
        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : patients.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center">
            <Users className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">No patients found</p>
            <p className="text-sm text-slate-600 mt-1">Add your first patient to get started</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {patients.map((p, i) => (
              <motion.div key={p._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-500/20 to-cyan-500/10 flex items-center justify-center border border-teal-500/20 shrink-0">
                    <span className="text-teal-400 font-semibold text-sm">{p.name.charAt(0)}</span>
                  </div>
                  <div>
                    <h3 className="text-white font-medium">{p.name}</h3>
                    <p className="text-xs text-slate-500">{p.age} yrs • {p.gender} {p.bloodGroup ? `• ${p.bloodGroup}` : ''}</p>
                    <div className="flex items-center gap-3 mt-1">
                      {p.phone && <span className="text-xs text-slate-500 flex items-center gap-1"><Phone className="w-3 h-3" />{p.phone}</span>}
                      {p.email && <span className="text-xs text-slate-500 flex items-center gap-1"><MailIcon className="w-3 h-3" />{p.email}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">{p.totalScans} scans</span>
                  <button onClick={() => handleEdit(p)} className="p-2 rounded-lg bg-navy-800 text-slate-400 hover:text-teal-400 hover:bg-navy-700 transition-all">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(p._id)} className="p-2 rounded-lg bg-navy-800 text-slate-400 hover:text-rose-400 hover:bg-navy-700 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Modal */}
        <AnimatePresence>
          {showModal && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 backdrop-blur-sm p-4">
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                className="glass-card rounded-2xl p-6 w-full max-w-lg max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-white">{editId ? 'Edit' : 'Add'} Patient</h2>
                  <button onClick={() => { setShowModal(false); resetForm(); }} className="p-2 rounded-lg bg-navy-800 text-slate-400 hover:text-white transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <form onSubmit={handleSubmit} className="flex flex-wrap gap-4">
                  {fields.map(f => (
                    <div key={f.name} className={f.half ? 'w-[calc(50%-8px)]' : 'w-full'}>
                      <label className="block text-xs text-slate-400 mb-1">{f.label}</label>
                      {f.type === 'select' ? (
                        <select name={f.name} value={form[f.name]} onChange={e => setForm({ ...form, [f.name]: e.target.value })}
                          className="w-full px-3 py-2.5 bg-navy-900 border border-slate-700 rounded-xl text-white text-sm focus:border-teal-500 focus:outline-none">
                          {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                      ) : f.type === 'textarea' ? (
                        <textarea name={f.name} value={form[f.name]} onChange={e => setForm({ ...form, [f.name]: e.target.value })} rows={2}
                          className="w-full px-3 py-2.5 bg-navy-900 border border-slate-700 rounded-xl text-white text-sm focus:border-teal-500 focus:outline-none resize-none" />
                      ) : (
                        <input type={f.type} name={f.name} value={form[f.name]} onChange={e => setForm({ ...form, [f.name]: e.target.value })}
                          required={f.required}
                          className="w-full px-3 py-2.5 bg-navy-900 border border-slate-700 rounded-xl text-white text-sm focus:border-teal-500 focus:outline-none placeholder:text-slate-600" />
                      )}
                    </div>
                  ))}
                  <button type="submit"
                    className="w-full py-3 mt-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all">
                    {editId ? 'Update' : 'Add'} Patient
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
