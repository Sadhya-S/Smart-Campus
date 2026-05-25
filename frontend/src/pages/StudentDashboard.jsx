import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { motion } from 'framer-motion';
import { HiOutlineUserGroup, HiOutlineCalendar, HiOutlineBadgeCheck, HiOutlineClock, HiOutlineLightningBolt, HiOutlineSparkles, HiOutlineArrowRight, HiX } from 'react-icons/hi';
import { fetchMyApplications, fetchEvents, requestAdmin } from '../api';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [recommendations, setRecommendations] = useState({ clubs: [], events: [] });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestingAdmin, setRequestingAdmin] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminReason, setAdminReason] = useState('');

  const handleRequestAdmin = async (e) => {
    if (e) e.preventDefault();
    if (!adminReason.trim()) return import('react-hot-toast').then(({ toast }) => toast.error('Please provide a reason'));
    
    setRequestingAdmin(true);
    try {
      await requestAdmin({ reason: adminReason });
      // Optimistically update context user object if possible, or just rely on state
      user.adminRequest = true;
      setShowAdminModal(false);
      import('react-hot-toast').then(({ toast }) => toast.success('Admin access requested successfully!'));
    } catch (error) {
      import('react-hot-toast').then(({ toast }) => toast.error(error.response?.data?.message || 'Failed to request admin access'));
    } finally {
      setRequestingAdmin(false);
    }
  };

  const API_URL = (() => {
    const url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return url.endsWith('/api') ? url : `${url}/api`;
  })();

  useEffect(() => {
    const getData = async () => {
      try {
        const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
        const [appRes, eventRes, recRes, statsRes] = await Promise.all([
          fetchMyApplications(),
          fetchEvents({ upcoming: 'true' }),
          fetch(`${API_URL}/recommendations`, { headers }).then(r => r.json()),
          fetch(`${API_URL}/leaderboard/my-stats`, { headers }).then(r => r.json())
        ]);
        setApplications(appRes.data);
        setUpcomingEvents(eventRes.data.slice(0, 5));
        setRecommendations(recRes);
        setStats(statsRes);
      } catch (error) {
        console.error('Failed to fetch dashboard data');
      } finally {
        setLoading(false);
      }
    };
    getData();
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row gap-8">
      <Sidebar role="student" />
      
      <div className="flex-grow space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome, {user?.name}!</h1>
            <p className="text-slate-400">Here's what's happening in your campus life.</p>
          </div>
          {stats?.user && (
            <div className="flex items-center gap-4 bg-primary/10 border border-primary/20 p-4 rounded-2xl">
              <div className="text-center px-4 border-r border-primary/20">
                <p className="text-[10px] uppercase tracking-widest text-primary font-bold">Total Points</p>
                <p className="text-2xl font-bold text-white">{stats.user.points || 0}</p>
              </div>
              <div className="text-center px-4">
                <p className="text-[10px] uppercase tracking-widest text-primary font-bold">Global Rank</p>
                <p className="text-2xl font-bold text-white">#{stats.rank}</p>
              </div>
              <Link to="/leaderboard" className="p-2 rounded-xl bg-primary text-white hover:bg-primary-dark transition-all">
                <HiOutlineArrowRight />
              </Link>
            </div>
          )}
          
          {user?.role === 'student' && (
            <button 
              onClick={() => user?.adminRequest ? null : setShowAdminModal(true)}
              disabled={user?.adminRequest}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                user?.adminRequest
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-white/5'
                : 'bg-primary/20 text-primary border border-primary/30 hover:bg-primary hover:text-white'
              }`}
            >
              {user?.adminRequest ? 'Admin Access Pending' : 'Request Club Admin'}
            </button>
          )}
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <StatCard icon={<HiOutlineUserGroup />} label="Joined Clubs" value={user?.joinedClubs?.length || 0} color="text-primary" />
          <StatCard icon={<HiOutlineCalendar />} label="Registered Events" value={user?.registeredEvents?.length || 0} color="text-secondary" />
          <StatCard icon={<HiOutlineBadgeCheck />} label="Applications" value={applications.filter(a => a.status === 'pending').length + ' Pending'} color="text-accent" />
        </div>

        {/* AI Recommendations */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <HiOutlineSparkles className="text-amber-500" /> Recommended For You
            </h2>
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">AI Powered</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {recommendations.clubs.map(club => (
              <Link to={`/clubs/${club._id}`} key={club._id} className="glass-card p-4 hover:border-primary/50 transition-all group">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center font-bold text-primary">
                    {club.name[0]}
                  </div>
                  <div>
                    <p className="font-bold text-sm group-hover:text-primary transition-colors">{club.name}</p>
                    <p className="text-[10px] text-slate-500 uppercase">{club.category}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-400">{club.memberCount} Members</span>
                  <span className="text-primary font-bold">Join Now →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Badges Section */}
        {stats?.badges?.length > 0 && (
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <HiOutlineLightningBolt className="text-amber-400" /> Your Achievements
            </h2>
            <div className="flex flex-wrap gap-4">
              {stats.badges.map(b => (
                <div key={b} className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-xl">{stats.allBadges[b]?.icon}</span>
                  <div className="text-left">
                    <p className="text-xs font-bold text-white">{stats.allBadges[b]?.name}</p>
                    <p className="text-[10px] text-slate-500">{stats.allBadges[b]?.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Content sections: User's Enrolled Stuff */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* My Joined Clubs */}
          <div className="glass-card p-6 border-t-4 border-t-primary">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <HiOutlineUserGroup className="text-primary" /> My Joined Clubs
            </h2>
            {user?.joinedClubs?.length > 0 ? (
              <div className="space-y-4">
                {user.joinedClubs.map(club => (
                  <Link to={`/clubs/${club._id}`} key={club._id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center font-bold text-primary overflow-hidden">
                        {club.logo ? <img src={club.logo} alt="" className="w-full h-full object-cover" /> : club.name[0]}
                      </div>
                      <div>
                        <p className="font-bold text-white">{club.name}</p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest">{club.category}</p>
                      </div>
                    </div>
                    <span className="text-primary text-sm font-bold">→</span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-slate-500 text-sm mb-4">You haven't joined any clubs yet.</p>
                <Link to="/clubs" className="text-primary font-bold text-sm">Explore Clubs</Link>
              </div>
            )}
          </div>

          {/* My Registered Events */}
          <div className="glass-card p-6 border-t-4 border-t-secondary">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <HiOutlineCalendar className="text-secondary" /> My Registered Events
            </h2>
            {user?.registeredEvents?.length > 0 ? (
              <div className="space-y-4">
                {user.registeredEvents.map(event => (
                  <Link to={`/events/${event._id || event}`} key={event._id || event} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center text-secondary font-bold">
                        {event.title ? event.title[0] : 'E'}
                      </div>
                      <div>
                        <p className="font-bold text-white">{event.title || 'Event Details'}</p>
                        {event.date && <p className="text-xs text-slate-400">{new Date(event.date).toLocaleDateString()}</p>}
                      </div>
                    </div>
                    <span className="bg-green-500/20 text-green-500 px-2 py-1 rounded text-[10px] font-bold uppercase">Registered</span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-slate-500 text-sm mb-4">No events registered yet.</p>
                <Link to="/events" className="text-secondary font-bold text-sm">Find Events</Link>
              </div>
            )}
          </div>
        </div>

        {/* Content sections: Applications and Upcoming */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Applications Status */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <HiOutlineBadgeCheck className="text-accent" /> My Applications
            </h2>
            {applications.length > 0 ? (
              <div className="space-y-4">
                {applications.slice(0, 4).map(app => (
                  <div key={app._id} className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-bold">{app.club.name}</p>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        app.status === 'accepted' ? 'bg-green-500/20 text-green-500' :
                        app.status === 'rejected' ? 'bg-red-500/20 text-red-500' :
                        app.status === 'interview' ? 'bg-yellow-500/20 text-yellow-500' :
                        'bg-blue-500/20 text-blue-500'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <HiOutlineClock />
                      <span>Applied on {new Date(app.createdAt).toLocaleDateString()}</span>
                    </div>

                    {app.status === 'interview' && app.interviewDate && (
                      <div className="mt-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 space-y-2">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-amber-500 uppercase tracking-widest">
                          <HiOutlineCalendar /> Interview Scheduled
                        </div>
                        <p className="text-sm font-bold text-white">
                          {new Date(app.interviewDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                        </p>
                        {app.adminRemarks && (
                          <p className="text-[10px] text-slate-400 italic">"{app.adminRemarks}"</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-slate-500 text-sm">No active applications.</p>
              </div>
            )}
          </div>

          <div className="glass-card p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <HiOutlineCalendar className="text-secondary" /> Upcoming Events
            </h2>
            {upcomingEvents.length > 0 ? (
              <div className="space-y-4">
                {upcomingEvents.map(event => (
                  <div key={event._id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center text-secondary font-bold">
                        {event.title[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{event.title}</p>
                        <p className="text-[10px] text-slate-500">{new Date(event.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <Link to={`/events/${event._id}`} className="text-secondary text-[10px] font-bold uppercase tracking-widest hover:underline">View</Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-slate-500 text-sm mb-4">No events registered this week.</p>
                <Link to="/events" className="text-secondary font-bold text-sm">Explore Events</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Admin Request Modal */}
      <AnimatePresence>
        {showAdminModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAdminModal(false)}
              className="absolute inset-0 bg-dark/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg glass-card p-8 z-10"
            >
              <button 
                onClick={() => setShowAdminModal(false)}
                className="absolute top-6 right-6 text-slate-400 hover:text-white"
              >
                <HiX className="text-2xl" />
              </button>

              <h2 className="text-2xl font-bold mb-2">Request Admin Privileges</h2>
              <p className="text-slate-400 mb-6">Tell the Super Admin why you want to create or manage a club.</p>

              <form onSubmit={handleRequestAdmin} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2">Motivation / Club Idea *</label>
                  <textarea 
                    required
                    className="input-field min-h-[120px] py-3"
                    placeholder="e.g., I want to start a Robotics Club to participate in national tournaments..."
                    value={adminReason}
                    onChange={(e) => setAdminReason(e.target.value)}
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={requestingAdmin}
                  className="neon-button w-full py-4 disabled:opacity-50"
                >
                  {requestingAdmin ? 'Submitting Request...' : 'Submit Request'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }) => (
  <motion.div 
    whileHover={{ scale: 1.02 }}
    className="glass-card p-6 flex items-center gap-4"
  >
    <div className={`text-3xl p-3 rounded-2xl bg-white/5 border border-white/10 ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-slate-500 text-sm font-medium">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  </motion.div>
);

export default StudentDashboard;
