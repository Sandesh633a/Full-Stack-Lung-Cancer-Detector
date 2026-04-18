import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Stethoscope, AlertCircle, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import signinBg from '../images/signinbackground.avif';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', specialization: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: 'name', label: 'Full Name', type: 'text', icon: User, placeholder: 'Dr. John Smith' },
    { name: 'email', label: 'Email', type: 'email', icon: Mail, placeholder: 'doctor@hospital.com' },
    { name: 'password', label: 'Password', type: 'password', icon: Lock, placeholder: '••••••••' },
    { name: 'specialization', label: 'Specialization', type: 'text', icon: Stethoscope, placeholder: 'Pulmonologist' },
  ];

  return (
    <div 
      className="relative z-10 min-h-screen flex items-center justify-center px-4 pt-20 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.7), rgba(15, 23, 42, 0.7)), url(${signinBg})` }}
    >
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-[Space_Grotesk] font-bold text-white mb-2">Create Account</h1>
          <p className="text-slate-400">Register as a doctor on LungAI</p>
        </div>

        <div className="glass-card rounded-2xl p-8">
          {error && (
            <div className="flex items-center gap-2 p-3 mb-6 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {fields.map(f => (
              <div key={f.name}>
                <label className="block text-sm text-slate-400 mb-1.5">{f.label}</label>
                <div className="relative">
                  <f.icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type={f.type} name={f.name} value={form[f.name]} onChange={handleChange}
                    required={f.name !== 'specialization'} placeholder={f.placeholder}
                    className="w-full pl-10 pr-4 py-3 bg-navy-900 border border-slate-700 rounded-xl text-white text-sm focus:border-teal-500 focus:outline-none transition-colors placeholder:text-slate-600" />
                </div>
              </div>
            ))}

            <button type="submit" disabled={loading}
              className="w-full py-3.5 mt-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-teal-500/25 transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {loading ? 'Creating account...' : <><UserPlus className="w-4 h-4" /> Create Account</>}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account? <Link to="/login" className="text-teal-400 hover:text-teal-300 transition-colors">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
