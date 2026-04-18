import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Upload, Brain, ShieldCheck, Timer, Activity, Stethoscope, HeartPulse, Microscope, ChevronRight, Sparkles, TrendingUp, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import homeBg from '../images/homebackground.jpg';
import lungImage from '../images/lungimage.jpg';
import aiXrayImage from '../images/aixray.jpeg';

const fadeUp = { hidden: { opacity: 0, y: 40 }, visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.15, duration: 0.6, ease: 'easeOut' } }) };

const stats = [
  { icon: TrendingUp, value: '95%+', label: 'Detection Accuracy' },
  { icon: Timer, value: '<3s', label: 'Analysis Time' },
  { icon: Users, value: '10K+', label: 'Scans Analyzed' },
  { icon: ShieldCheck, value: '24/7', label: 'Availability' },
];

const features = [
  { icon: Upload, title: 'Easy Upload', desc: 'Simply drag and drop your chest X-ray image. We support JPEG, PNG and DICOM formats for maximum compatibility.', color: 'from-teal-500 to-cyan-500' },
  { icon: Brain, title: 'AI-Powered Analysis', desc: 'Our custom-trained CNN model processes your X-ray in seconds, identifying patterns invisible to the naked eye.', color: 'from-cyan-500 to-blue-500' },
  { icon: ShieldCheck, title: 'Accurate Results', desc: 'Trained on thousands of clinical X-rays from Apollo Diagnostics, delivering reliable pneumonia detection with high confidence.', color: 'from-emerald-500 to-teal-500' },
  { icon: Timer, title: 'Instant Results', desc: 'No waiting rooms, no appointments. Get your preliminary diagnosis within seconds, anytime, anywhere.', color: 'from-amber-400 to-orange-500' },
];

const diseaseInfo = [
  { icon: Stethoscope, title: 'What is Pneumonia?', desc: 'Pneumonia is a lung infection that inflames the air sacs, filling them with fluid or pus. It can range from mild to life-threatening and affects millions worldwide each year.' },
  { icon: HeartPulse, title: 'Why Early Detection?', desc: 'Early detection of pneumonia significantly reduces mortality rates. Chest X-rays remain one of the most effective and accessible diagnostic tools available globally.' },
  { icon: Microscope, title: 'AI in Healthcare', desc: 'Deep learning models can match or exceed radiologist-level accuracy in detecting pneumonia, bringing expert-level care to remote and underserved areas.' },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const handleDiagnose = () => navigate(isAuthenticated ? '/diagnose' : '/login');

  return (
    <div className="relative z-10">
      {/* ─── HERO ─── */}
      <section className="relative min-h-[90vh] flex flex-col justify-center overflow-hidden pt-24 pb-12">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img src={homeBg} alt="Background" className="w-full h-full object-cover opacity-40 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/60 via-navy-950/40 to-navy-950/90" />
        </div>
        {/* Radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-teal-500/5 rounded-full blur-3xl pointer-events-none z-0" />

        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div initial="hidden" animate="visible" className="relative z-10">
            <motion.div variants={fadeUp} custom={0} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-teal-400 font-medium mb-6 border border-teal-500/20">
              <Sparkles className="w-3.5 h-3.5" /> AI-Powered Diagnostics
            </motion.div>

            <motion.h1 variants={{ hidden: { opacity: 0, y: 40 }, visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.15, duration: 0.6, ease: 'easeOut' } }) }} custom={1} className="text-4xl sm:text-5xl lg:text-7xl font-[Space_Grotesk] font-bold text-white leading-[1.2] mb-8 drop-shadow-lg">
              Detect Lung<br />
              Diseases with<br />
              <span className="gradient-text drop-shadow-md">Artificial Intelligence</span>
            </motion.h1>

            <motion.p variants={fadeUp} custom={2} className="text-lg text-slate-400 leading-relaxed max-w-lg mb-8">
              Upload a chest X-ray and receive an instant AI-powered analysis. Our deep learning model identifies pneumonia with clinical-grade accuracy, making expert diagnostics accessible to everyone.
            </motion.p>

            <motion.div variants={fadeUp} custom={3} className="flex flex-wrap gap-4">
              <button onClick={handleDiagnose} className="group px-7 py-3.5 bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-xl hover:shadow-teal-500/25 transition-all duration-300 hover:scale-105 flex items-center gap-2">
                Start Diagnosis <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <Link to="/how-it-works" className="px-7 py-3.5 glass text-teal-400 font-semibold rounded-xl hover:bg-teal-500/10 transition-all duration-300 border border-teal-500/20">
                Learn More
              </Link>
            </motion.div>
          </motion.div>

          {/* Hero visual */}
          <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.3 }}
            className="relative hidden lg:block">
            <div className="relative w-full max-w-md mx-auto">
              {/* Glow behind */}
              <div className="absolute inset-0 bg-gradient-to-br from-teal-500/20 to-cyan-500/10 rounded-3xl blur-2xl" />

              {/* X-ray card */}
              <div className="relative glass-card rounded-3xl p-6 animate-float">
                <div className="relative overflow-hidden rounded-2xl bg-navy-900">
                  <img src={lungImage} alt="Chest X-ray" className="w-full h-80 object-cover opacity-80" />
                  <div className="scan-overlay" />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-navy-950 via-navy-950/80 to-transparent p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                      <span className="text-xs text-emerald-400 font-medium">AI Analysis Active</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center">
                  <div>
                    <p className="text-xs text-slate-500">Classification</p>
                    <p className="text-sm font-semibold text-white">Normal / Pneumonia</p>
                  </div>
                  <div className="px-3 py-1.5 bg-teal-500/10 rounded-lg border border-teal-500/20">
                    <p className="text-xs text-teal-400 font-medium">95.2% Confidence</p>
                  </div>
                </div>
              </div>

              {/* Floating badge */}
              <div className="absolute -top-4 -right-4 glass-card rounded-2xl p-4 animate-float-delay">
                <Activity className="w-8 h-8 text-teal-400 mb-1" />
                <p className="text-xs text-slate-400">Real-time</p>
                <p className="text-sm font-bold text-white">Detection</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── STATS ─── */}
      <section className="relative z-20 mt-12 lg:-mt-12">
        <div className="max-w-5xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="glass-card rounded-2xl p-8 grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }} className="text-center">
                <s.icon className="w-6 h-6 text-teal-400 mx-auto mb-2" />
                <p className="text-2xl sm:text-3xl font-[Space_Grotesk] font-bold text-white">{s.value}</p>
                <p className="text-xs text-slate-500 mt-1">{s.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section className="relative z-10 py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <span className="text-xs text-teal-400 font-medium uppercase tracking-widest">Features</span>
            <h2 className="text-3xl sm:text-4xl font-[Space_Grotesk] font-bold text-white mt-3 mb-4">Why Choose <span className="gradient-text">LungAI?</span></h2>
            <p className="text-slate-400 max-w-2xl mx-auto">Our platform combines cutting-edge deep learning with intuitive design, making professional-grade lung diagnostics available at your fingertips.</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-6 group cursor-default">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="section-divider max-w-5xl mx-auto" />

      {/* ─── DISEASE INFO ─── */}
      <section className="relative z-10 py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <span className="text-xs text-teal-400 font-medium uppercase tracking-widest">Understanding</span>
            <h2 className="text-3xl sm:text-4xl font-[Space_Grotesk] font-bold text-white mt-3 mb-4">The Importance of <span className="gradient-text">Lung Health</span></h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {diseaseInfo.map((d, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="glass-card rounded-2xl p-8">
                <d.icon className="w-10 h-10 text-teal-400 mb-4" />
                <h3 className="text-xl font-semibold text-white mb-3">{d.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{d.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="section-divider max-w-5xl mx-auto" />

      {/* ─── AI VISUAL ─── */}
      <section className="relative z-10 py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <img src={aiXrayImage} alt="AI analyzing X-ray" className="rounded-2xl shadow-2xl shadow-teal-500/10 w-full" />
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="text-xs text-teal-400 font-medium uppercase tracking-widest">Our Technology</span>
              <h2 className="text-3xl sm:text-4xl font-[Space_Grotesk] font-bold text-white mt-3 mb-6">
                Powered by a <span className="gradient-text">Custom CNN</span>
              </h2>
              <p className="text-slate-400 leading-relaxed mb-6">
                We built a 9-layer Convolutional Neural Network from scratch using PyTorch. The model was trained on clinical X-ray data from Apollo Diagnostics, learning to differentiate healthy lungs from those affected by pneumonia.
              </p>
              <ul className="flex flex-col gap-4">
                {['9 convolutional blocks with BatchNorm & ReLU', 'Global Average Pooling for robust feature extraction', 'Binary classification: Normal vs Pneumonia', 'Trained with real clinical X-ray data'].map((item, i) => (
                  <li key={i} className="flex items-start gap-4">
                    <div className="w-5 h-5 rounded-full bg-teal-500/20 flex items-center justify-center shrink-0 shadow-sm border border-teal-500/10">
                      <div className="w-2 h-2 bg-teal-400 rounded-full" />
                    </div>
                    <span className="text-sm text-slate-300 leading-tight">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="relative z-10 py-16 mb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="glass-card rounded-3xl p-12 sm:p-16 relative overflow-hidden shadow-2xl shadow-navy-950/50">
            <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 to-cyan-500/5" />
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-[Space_Grotesk] font-bold text-white mb-4">Ready to Get Started?</h2>
              <p className="text-slate-400 max-w-lg mx-auto mb-8">Sign in to start diagnosing patients with AI-powered chest X-ray analysis. Secure, fast, and built for clinical practice.</p>
              <button onClick={handleDiagnose}
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-bold rounded-xl hover:shadow-xl hover:shadow-teal-500/25 transition-all duration-300 hover:scale-105 text-lg">
                {isAuthenticated ? 'Go to Diagnosis' : 'Sign In & Start'} <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
