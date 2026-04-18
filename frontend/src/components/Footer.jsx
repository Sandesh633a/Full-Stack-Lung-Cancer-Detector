import { Link } from 'react-router-dom';
import { Activity, Mail, Heart } from 'lucide-react';

const GithubIcon = ({ className }) => (
  <svg
    className={className}  
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);
export default function Footer() {
  return (
    <footer className="relative border-t border-teal-500/10 bg-navy-950/80">
      <div className="section-divider" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <span className="font-[Space_Grotesk] text-xl font-bold text-white">Lung<span className="gradient-text">AI</span></span>
            </Link>
            <p className="text-slate-500 text-sm leading-relaxed mb-6">
              Revolutionizing lung disease detection with AI. Fast, accurate, accessible diagnostics for everyone.
            </p>
            <div className="flex items-center gap-3">
              {[GithubIcon, Mail].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-lg bg-navy-800 flex items-center justify-center text-slate-500 hover:text-teal-400 hover:bg-navy-700 transition-all">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-[Space_Grotesk] font-semibold text-white text-sm mb-4 tracking-wide uppercase">Quick Links</h4>
            <ul className="space-y-2.5">
              {[{ name: 'Home', path: '/' }, { name: 'Diagnose', path: '/diagnose' }, { name: 'How It Works', path: '/how-it-works' }, { name: 'About', path: '/about' }].map(l => (
                <li key={l.path}><Link to={l.path} className="text-sm text-slate-500 hover:text-teal-400 transition-colors">{l.name}</Link></li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-[Space_Grotesk] font-semibold text-white text-sm mb-4 tracking-wide uppercase">Technology</h4>
            <ul className="space-y-2.5">
              {['PyTorch CNN', 'FastAPI Backend', 'React Frontend', 'Computer Vision'].map(item => (
                <li key={item}><span className="text-sm text-slate-500">{item}</span></li>
              ))}
            </ul>
          </div>

          {/* Disclaimer */}
          <div>
            <h4 className="font-[Space_Grotesk] font-semibold text-white text-sm mb-4 tracking-wide uppercase">Disclaimer</h4>
            <p className="text-sm text-slate-500 leading-relaxed">
              LungAI is a research tool and does not replace professional medical diagnosis. Always consult a qualified healthcare provider.
            </p>
          </div>
        </div>

        <div className="section-divider mt-12 mb-6" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-600">© {new Date().getFullYear()} LungAI. All rights reserved.</p>
          <p className="text-xs text-slate-600 flex items-center gap-1">Made with <Heart className="w-3 h-3 text-rose-500" /> for better healthcare</p>
        </div>
      </div>
    </footer>
  );
}
