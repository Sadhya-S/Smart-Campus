import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiOutlineViewGrid, HiOutlineUserGroup, HiOutlineInbox, HiOutlineCalendar, 
  HiOutlineLogout, HiOutlineArrowLeft, HiOutlineBell, HiOutlineChartBar, 
  HiOutlineShieldCheck, HiMenuAlt2, HiX 
} from 'react-icons/hi';
import NotificationsDropdown from './NotificationsDropdown';

const AdminLayout = ({ children }) => {
  const { logout, user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Overview', path: '/admin', icon: <HiOutlineViewGrid /> },
    { name: 'Applications', path: '/admin/applications', icon: <HiOutlineInbox /> },
    { name: 'Members', path: '/admin/members', icon: <HiOutlineUserGroup /> },
    { name: 'Events', path: '/admin/events', icon: <HiOutlineCalendar /> },
    { name: 'Analytics', path: '/admin/analytics', icon: <HiOutlineChartBar /> },
  ];

  if (user?.role === 'superadmin') {
    menuItems.push({ name: 'User Management', path: '/admin/users', icon: <HiOutlineShieldCheck /> });
  }

  const isActive = (path) => {
    if (path === '/admin') return location.pathname === '/admin' || location.pathname === '/admin/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-slate-200 flex overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`
        fixed md:relative z-50 w-64 bg-[#11111a] border-r border-white/5 flex flex-col h-screen transition-transform duration-300
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-8 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            CAMPUS ADMIN
          </Link>
          <button className="md:hidden text-slate-400" onClick={() => setIsSidebarOpen(false)}>
            <HiX className="text-2xl" />
          </button>
        </div>

        {user?.role === 'superadmin' && (
          <div className="px-6 mb-6">
            <div className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-bold uppercase tracking-[0.2em] text-center">
              Super Admin Mode
            </div>
          </div>
        )}

        <nav className="flex-grow px-4 space-y-2 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive(item.path)
                  ? 'bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(14,165,233,0.1)]'
                  : 'text-slate-500 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5 space-y-2">
          <button 
            onClick={() => navigate('/')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:text-white hover:bg-white/5 transition-all"
          >
            <HiOutlineArrowLeft />
            <span>Back to Portal</span>
          </button>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500/80 hover:text-red-500 hover:bg-red-500/10 transition-all"
          >
            <HiOutlineLogout />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-grow flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-[#11111a]/50 backdrop-blur-xl border-b border-white/5 px-4 md:px-8 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-2 rounded-lg bg-white/5 text-slate-400"
              onClick={() => setIsSidebarOpen(true)}
            >
              <HiMenuAlt2 className="text-2xl" />
            </button>
            <h2 className="text-xs md:text-sm font-bold text-slate-500 uppercase tracking-widest hidden sm:block">
              {menuItems.find(i => isActive(i.path))?.name || 'Admin Panel'}
            </h2>
          </div>

          <div className="flex items-center gap-3 md:gap-6">
            <NotificationsDropdown />
            
            <div className="flex items-center gap-3 pl-3 md:pl-6 border-l border-white/10">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-white leading-none">{user?.name}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-tighter mt-1">
                  {user?.role === 'superadmin' ? 'Super Admin' : 'Club Manager'}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center font-bold text-primary border border-primary/20 shadow-inner">
                {user?.name?.[0]}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-grow overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

