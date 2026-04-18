import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Download, Filter, Trash2, FileText, ChevronDown } from 'lucide-react';
import api from '../utils/api';

export default function HistoryPage() {
  const [diagnoses, setDiagnoses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchHistory = () => {
    setLoading(true);
    api.get('/history', { params: { result: filter || undefined, page, limit: 15 } })
      .then(res => { setDiagnoses(res.data.diagnoses); setTotalPages(res.data.pages); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchHistory(); }, [filter, page]);

  const handleDownloadReport = async (id) => {
    try {
      const res = await api.get(`/reports/${id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a'); a.href = url;
      a.download = `LungAI_Report_${id}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) { console.error('Report download failed:', err); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this diagnosis record?')) return;
    await api.delete(`/history/${id}`);
    fetchHistory();
  };

  return (
    <div className="relative z-10 min-h-screen pt-[120px] pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-[Space_Grotesk] font-bold text-white mb-1">
            Diagnosis <span className="gradient-text">History</span>
          </h1>
          <p className="text-slate-400 text-sm">All your past X-ray analyses</p>
        </motion.div>

        {/* Filter */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="flex items-center gap-3 mb-6">
          <Filter className="w-4 h-4 text-slate-500" />
          {['All', 'Normal', 'Pneumonia'].map(f => (
            <button key={f} onClick={() => { setFilter(f === 'All' ? '' : f); setPage(1); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${(f === 'All' && !filter) || filter === f ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'text-slate-400 hover:text-white bg-navy-800'}`}>
              {f}
            </button>
          ))}
        </motion.div>

        {/* History List */}
        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : diagnoses.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center">
            <Clock className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">No diagnosis records found</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {diagnoses.map((d, i) => (
              <motion.div key={d._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full shrink-0 ${d.predictionLabel === 'Normal' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-white font-medium">{d.patient?.name || 'Unlinked Patient'}</h3>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${d.predictionLabel === 'Normal' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                        {d.predictionLabel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {new Date(d.createdAt).toLocaleDateString()} at {new Date(d.createdAt).toLocaleTimeString()} • {d.originalFilename || 'xray.jpg'}
                    </p>
                    {d.notes && <p className="text-xs text-slate-400 mt-1 italic">"{d.notes}"</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleDownloadReport(d._id)}
                    className="p-2 rounded-lg bg-navy-800 text-slate-400 hover:text-teal-400 hover:bg-navy-700 transition-all" title="Download PDF Report">
                    <Download className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(d._id)}
                    className="p-2 rounded-lg bg-navy-800 text-slate-400 hover:text-rose-400 hover:bg-navy-700 transition-all" title="Delete">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-4">
                {Array.from({ length: totalPages }, (_, i) => (
                  <button key={i} onClick={() => setPage(i + 1)}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${page === i + 1 ? 'bg-teal-500 text-white' : 'bg-navy-800 text-slate-400 hover:text-white'}`}>
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
