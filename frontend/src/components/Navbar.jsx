import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { HiMenuAlt3, HiX } from 'react-icons/hi';
import NotificationsDropdown from './NotificationsDropdown';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Clubs', path: '/clubs' },
    { name: 'Events', path: '/events' },
    { name: 'Feed', path: '/feed' },
    { name: 'Leaderboard', path: '/leaderboard' },
  ];

  return (
    <nav className="glass-nav px-6 py-4 flex items-center justify-between">
      <Link to="/" className="text-2xl font-bold neon-text">
        SMART CAMPUS
      </Link>

      {/* Desktop Menu */}
      <div className="hidden md:flex items-center gap-8">
        {navLinks.map((link) => (
          <Link 
            key={link.path} 
            to={link.path} 
            className="hover:text-primary transition-colors font-medium"
          >
            {link.name}
          </Link>
        ))}

        {user ? (
          <div className="flex items-center gap-4">
            <NotificationsDropdown />
            
            {/* Quick Switch for Admins & Super Admins */}
            {(user.role === 'admin' || user.role === 'superadmin') && (
              <button 
                onClick={() => navigate(location.pathname.startsWith('/admin') ? '/dashboard' : '/admin')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all text-xs font-bold border ${
                  user.role === 'superadmin' 
                    ? 'bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500 hover:text-white' 
                    : 'bg-primary/10 text-primary border-primary/20 hover:bg-primary hover:text-white'
                }`}
              >
                {location.pathname.startsWith('/admin') 
                  ? 'Student View' 
                  : (user.role === 'superadmin' ? 'Master Panel' : 'Admin Panel')}
              </button>
            )}

            <Link 
              to={user.role === 'admin' ? '/admin' : '/dashboard'} 
              className="px-5 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-sm font-medium"
            >
              Dashboard
            </Link>
            <button 
              onClick={logout}
              className="text-slate-400 hover:text-white text-sm"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link to="/login" className="font-medium hover:text-primary transition-colors">Login</Link>
            <Link to="/register" className="neon-button text-sm py-2">Join Now</Link>
          </div>
        )}
      </div>

      {/* Mobile Toggle */}
      <button className="md:hidden text-2xl" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <HiX /> : <HiMenuAlt3 />}
      </button>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-dark/95 backdrop-blur-xl border-b border-white/5 p-6 flex flex-col gap-4 md:hidden"
          >
            {navLinks.map((link) => (
              <Link 
                key={link.path} 
                to={link.path} 
                onClick={() => setIsOpen(false)}
                className="text-lg font-medium"
              >
                {link.name}
              </Link>
            ))}
            <hr className="border-white/10" />
            {user ? (
              <Link 
                to={user.role === 'admin' ? '/admin' : '/dashboard'} 
                onClick={() => setIsOpen(false)}
                className="text-primary font-medium"
              >
                Dashboard
              </Link>
            ) : (
              <Link to="/register" onClick={() => setIsOpen(false)} className="neon-button text-center">
                Register
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
