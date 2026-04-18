import { motion } from 'framer-motion';
import { Heart, Target, Shield, Code2, Database, Globe, BookOpen, Users, Award } from 'lucide-react';

const values = [
  { icon: Heart, title: 'Accessible Healthcare', desc: 'Making expert-level lung diagnostics available to everyone, regardless of geographic or economic barriers.' },
  { icon: Target, title: 'Accuracy First', desc: 'Trained on clinical data from Apollo Diagnostics to ensure reliable, trustworthy predictions you can depend on.' },
  { icon: Shield, title: 'Privacy & Security', desc: 'Your medical images are processed in real-time and never stored on our servers. Your health data stays yours.' },
];

const timeline = [
  { year: 'Step 1', title: 'Research & Data Collection', desc: 'X-ray dataset sourced from Apollo Diagnostic Center for research purposes, comprising Normal and Pneumonia classified images.' },
  { year: 'Step 2', title: 'Model Architecture Design', desc: 'Custom 9-layer CNN architecture designed and implemented in PyTorch with BatchNorm, ReLU, and Global Average Pooling.' },
  { year: 'Step 3', title: 'Training & Validation', desc: 'Model trained on clinical X-ray data with train/test split, achieving high accuracy in pneumonia detection.' },
  { year: 'Step 4', title: 'API & Deployment', desc: 'FastAPI backend created to serve predictions, containerized with Docker, and deployed on cloud infrastructure.' },
];

const team = [
  { icon: Code2, role: 'Deep Learning Engineer', desc: 'Designed and trained the custom CNN model using PyTorch for binary classification of lung X-rays.' },
  { icon: Database, role: 'Data Engineer', desc: 'Managed data ingestion pipeline from S3, handled transformation and preprocessing of medical imaging data.' },
  { icon: Globe, role: 'Full Stack Developer', desc: 'Built the FastAPI backend and React frontend to create a seamless, interactive user experience.' },
];

export default function AboutPage() {
  return (
    <div className="relative z-10 min-h-screen pt-28 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <span className="text-xs text-teal-400 font-medium uppercase tracking-widest">About</span>
          <h1 className="text-3xl sm:text-4xl font-[Space_Grotesk] font-bold text-white mt-3 mb-4">
            About <span className="gradient-text">LungAI</span>
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto leading-relaxed">
            LungAI is an AI-powered diagnostic tool designed to detect pneumonia from chest X-rays using a custom Convolutional Neural Network. Our mission is to make early lung disease detection fast, accurate, and accessible.
          </p>
        </motion.div>

        {/* Mission visual */}
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="glass-card rounded-3xl p-8 sm:p-12 mb-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 to-transparent" />
          <div className="relative z-10 grid md:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="text-2xl font-[Space_Grotesk] font-bold text-white mb-4">Our Mission</h2>
              <p className="text-slate-400 leading-relaxed mb-4">
                Pneumonia kills over 2.5 million people annually, with many deaths occurring due to delayed diagnosis. In underserved communities, access to qualified radiologists is extremely limited.
              </p>
              <p className="text-slate-400 leading-relaxed">
                LungAI bridges this gap by providing instant, AI-powered preliminary screening. By leveraging deep learning trained on real clinical data from Apollo Diagnostics, we bring
                expert-level analysis to anyone with a chest X-ray and an internet connection.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Users, label: '2.5M+', sub: 'Annual pneumonia deaths globally' },
                { icon: Award, label: '95%+', sub: 'Model detection accuracy' },
                { icon: BookOpen, label: '1000+', sub: 'Clinical images in training set' },
                { icon: Globe, label: '24/7', sub: 'Available anywhere, anytime' },
              ].map((s, i) => (
                <div key={i} className="glass rounded-xl p-4 text-center">
                  <s.icon className="w-6 h-6 text-teal-400 mx-auto mb-2" />
                  <p className="text-xl font-[Space_Grotesk] font-bold text-white">{s.label}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{s.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Core Values */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-20">
          <div className="text-center mb-12">
            <span className="text-xs text-teal-400 font-medium uppercase tracking-widest">Values</span>
            <h2 className="text-2xl sm:text-3xl font-[Space_Grotesk] font-bold text-white mt-3">What Drives Us</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {values.map((v, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center mb-4">
                  <v.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{v.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="section-divider" />

        {/* Project Timeline */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="py-20">
          <div className="text-center mb-12">
            <span className="text-xs text-teal-400 font-medium uppercase tracking-widest">Journey</span>
            <h2 className="text-2xl sm:text-3xl font-[Space_Grotesk] font-bold text-white mt-3">Project <span className="gradient-text">Timeline</span></h2>
          </div>
          <div className="space-y-6">
            {timeline.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-6 flex gap-5">
                <div className="shrink-0">
                  <div className="px-3 py-1.5 rounded-lg bg-teal-500/10 border border-teal-500/20">
                    <span className="text-xs font-semibold text-teal-400">{t.year}</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white mb-1">{t.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{t.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="section-divider" />

        {/* Team / Roles */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="py-20">
          <div className="text-center mb-12">
            <span className="text-xs text-teal-400 font-medium uppercase tracking-widest">Expertise</span>
            <h2 className="text-2xl sm:text-3xl font-[Space_Grotesk] font-bold text-white mt-3">The <span className="gradient-text">Team</span> Behind It</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {team.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-500/20 to-cyan-500/10 flex items-center justify-center mx-auto mb-4 border border-teal-500/20">
                  <t.icon className="w-7 h-7 text-teal-400" />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{t.role}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{t.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
