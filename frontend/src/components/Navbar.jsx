import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Activity, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const publicLinks = [
  { name: 'Home', path: '/' },
  { name: 'How It Works', path: '/how-it-works' },
  { name: 'About', path: '/about' },
];

const authLinks = [
  { name: 'Dashboard', path: '/dashboard' },
  { name: 'Diagnose', path: '/diagnose' },
  { name: 'Patients', path: '/patients' },
  { name: 'History', path: '/history' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setIsOpen(false), [location]);

  const navLinks = isAuthenticated ? authLinks : publicLinks;

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-navy-950/70 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] border-b border-white/5' : 'bg-transparent py-2'}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-400 flex items-center justify-center shadow-[0_0_20px_rgba(20,184,166,0.3)] group-hover:shadow-[0_0_30px_rgba(20,184,166,0.5)] transition-shadow duration-500 border border-white/10">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full animate-pulse border-2 border-navy-950" />
            </div>
            <div>
              <span className="font-[Space_Grotesk] text-xl font-bold text-white tracking-tight">
                Lung<span className="gradient-text">AI</span>
              </span>
              <p className="text-[10px] text-slate-500 -mt-0.5 tracking-widest uppercase">Diagnostics</p>
            </div>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1.5 px-2 py-1.5 rounded-full bg-navy-900/30 border border-white/5 backdrop-blur-md shadow-inner">
            {navLinks.map(link => (
              <Link key={link.path} to={link.path}
                className={`relative px-5 py-2 rounded-full text-sm font-medium transition-colors duration-300 ${location.pathname === link.path ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                {location.pathname === link.path && (
                  <motion.div layoutId="navbar-active"
                    className="absolute inset-0 bg-gradient-to-r from-teal-500/20 to-cyan-500/20 rounded-full border border-teal-500/30 shadow-[0_0_15px_rgba(20,184,166,0.15)]"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }} />
                )}
                <span className="relative z-10">{link.name}</span>
              </Link>
            ))}
          </div>

          {/* CTA / Auth */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-navy-900/40 border border-white/5 shadow-inner">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-teal-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                    <User className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-sm text-slate-200 font-medium tracking-wide">Dr. {user?.name?.split(' ')[0]}</span>
                </div>
                <button onClick={logout}
                  className="p-2.5 rounded-full bg-navy-900/50 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all duration-300" title="Logout">
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors font-medium relative group">
                  Sign In
                  <span className="absolute -bottom-1 left-4 right-4 h-px bg-gradient-to-r from-transparent via-teal-400 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
                </Link>
                <Link to="/register"
                  className="relative group px-6 py-2.5 bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-sm font-semibold rounded-full shadow-[0_4px_14px_rgba(20,184,166,0.25)] hover:shadow-[0_6px_20px_rgba(20,184,166,0.4)] transition-all duration-300 hover:-translate-y-0.5 overflow-hidden">
                  <div className="absolute inset-0 bg-white/20 -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <span className="relative z-10">Get Started</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Toggle */}
          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-slate-400 hover:text-white transition-colors">
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-t border-teal-500/10">
            <div className="px-4 py-4 space-y-1">
              {navLinks.map(link => (
                <Link key={link.path} to={link.path}
                  className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all ${location.pathname === link.path ? 'text-teal-400 bg-teal-500/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
                  {link.name}
                </Link>
              ))}
              {isAuthenticated ? (
                <button onClick={logout} className="block w-full mt-3 px-4 py-3 text-rose-400 text-sm font-medium rounded-xl text-left hover:bg-rose-500/10 transition-colors">
                  Sign Out
                </button>
              ) : (
                <Link to="/login" className="block mt-3 px-4 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-sm font-semibold rounded-xl text-center">
                  Sign In
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
