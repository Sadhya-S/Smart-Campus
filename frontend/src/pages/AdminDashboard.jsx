import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchMyClub, fetchClubApplications, updateApplicationStatus, createClub } from '../api';
import { HiOutlineUserGroup, HiOutlineCalendar, HiOutlineInbox, HiOutlineExternalLink, HiX, HiCheck, HiBan, HiOutlineExclamationCircle, HiOutlineGlobeAlt, HiOutlineShieldCheck, HiPlus } from 'react-icons/hi';
import { toast } from 'react-hot-toast';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [club, setClub] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);
  const [newClubData, setNewClubData] = useState({ name: '', description: '', category: 'Technical', venue: '', contactEmail: '' });
  const [newEventData, setNewEventData] = useState({ title: '', description: '', date: '', time: '', venue: '', category: 'Workshop', maxAttendees: 100 });

  const getAdminData = async () => {
    try {
      const clubRes = await fetchMyClub();
      setClub(clubRes.data);
      const appRes = await fetchClubApplications(clubRes.data._id, { status: 'pending' });
      setApplications(appRes.data);
    } catch (error) {
      // May not have a club yet
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAdminData();
  }, []);

  const [showInterviewFields, setShowInterviewFields] = useState(false);
  const [interviewDetails, setInterviewDetails] = useState({ date: '', time: '', notes: '' });

  const handleCreateClub = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      await createClub(newClubData);
      toast.success('Club created successfully!');
      getAdminData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create club');
    } finally {
      setProcessing(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      await import('../api').then(api => api.createEvent({ ...newEventData, club: club._id }));
      toast.success('Event created successfully!');
      setShowEventForm(false);
      setNewEventData({ title: '', description: '', date: '', time: '', venue: '', category: 'Workshop', maxAttendees: 100 });
      getAdminData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create event');
    } finally {
      setProcessing(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    setProcessing(true);
    try {
      const payload = { status };
      if (status === 'interview') {
        payload.interviewDate = `${interviewDetails.date}T${interviewDetails.time}`;
        payload.adminRemarks = interviewDetails.notes;
      }
      await updateApplicationStatus(id, payload);
      toast.success(`Application ${status} successfully`);
      setSelectedApp(null);
      setShowInterviewFields(false);
      setInterviewDetails({ date: '', time: '', notes: '' });
      getAdminData();
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center py-24"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;

  if (user?.role === 'superadmin') {
    return (
      <div className="text-center py-24">
        <div className="w-20 h-20 bg-amber-500/10 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-amber-500/20">
          <HiOutlineShieldCheck className="text-4xl text-amber-500" />
        </div>
        <h2 className="text-3xl font-bold mb-4">Super Admin Dashboard</h2>
        <p className="text-slate-400 mb-8 max-w-md mx-auto">
          You have global access. Use the sidebar to manage users across the entire platform or view global analytics.
        </p>
        <div className="flex items-center justify-center gap-4">
          <button onClick={() => navigate('/admin/users')} className="neon-button">Manage Users</button>
          <button onClick={() => navigate('/admin/analytics')} className="px-8 py-3 rounded-full font-semibold bg-white/5 border border-white/10 hover:bg-white/10 transition-all">Global Analytics</button>
        </div>
      </div>
    );
  }

  if (!club && !loading) {
    if (showCreateForm) {
      return (
        <div className="max-w-2xl mx-auto py-12">
          <div className="glass-card p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold flex items-center gap-2"><HiOutlineGlobeAlt className="text-primary" /> Create New Club</h2>
              <button onClick={() => setShowCreateForm(false)} className="text-slate-400 hover:text-white"><HiX className="text-2xl" /></button>
            </div>
            <form onSubmit={handleCreateClub} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-300 mb-2">Club Name *</label>
                <input required type="text" className="input-field" placeholder="e.g. Coding Club" value={newClubData.name} onChange={e => setNewClubData({...newClubData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-300 mb-2">Category *</label>
                <select className="input-field" value={newClubData.category} onChange={e => setNewClubData({...newClubData, category: e.target.value})}>
                  <option>Technical</option>
                  <option>Cultural</option>
                  <option>Sports</option>
                  <option>Art</option>
                  <option>Music</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-300 mb-2">Description *</label>
                <textarea required className="input-field min-h-[120px] py-3" placeholder="What is your club about?" value={newClubData.description} onChange={e => setNewClubData({...newClubData, description: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2">Default Venue</label>
                  <input type="text" className="input-field" placeholder="e.g. Room 101" value={newClubData.venue} onChange={e => setNewClubData({...newClubData, venue: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2">Contact Email</label>
                  <input type="email" className="input-field" placeholder="club@university.edu" value={newClubData.contactEmail} onChange={e => setNewClubData({...newClubData, contactEmail: e.target.value})} />
                </div>
              </div>
              <button type="submit" disabled={processing} className="neon-button w-full py-4 mt-4">
                {processing ? 'Creating...' : 'Launch Club'}
              </button>
            </form>
          </div>
        </div>
      );
    }

    return (
      <div className="text-center py-24 glass-card max-w-2xl mx-auto mt-12">
        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-primary/20">
          <HiOutlineGlobeAlt className="text-4xl text-primary" />
        </div>
        <h2 className="text-3xl font-bold mb-4">Initialize Your Organization</h2>
        <p className="text-slate-400 mb-8 max-w-md mx-auto">
          Welcome to the Admin Hub! You haven't initialized your club profile yet. Create your organization now to start recruiting members and managing events.
        </p>
        <button onClick={() => setShowCreateForm(true)} className="neon-button flex items-center gap-2 mx-auto">
          <HiPlus /> Create Your Club
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<HiOutlineUserGroup />} label="Total Members" value={club?.members?.length || 0} color="text-blue-500" />
        <StatCard icon={<HiOutlineInbox />} label="Pending Apps" value={applications.length} color="text-purple-500" />
        <StatCard icon={<HiOutlineCalendar />} label="Active Events" value="0" color="text-emerald-500" />
        <StatCard icon={<HiOutlineGlobeAlt />} label="Public Reach" value="High" color="text-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Applications List */}
        <div className="lg:col-span-2 glass-card overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-xl font-bold">Recent Applications</h2>
            <button className="text-primary text-sm font-semibold hover:underline">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-500 text-[10px] uppercase tracking-widest">
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {applications.slice(0, 5).map(app => (
                  <tr key={app._id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-xs font-bold text-primary group-hover:bg-primary group-hover:text-white transition-all">
                          {app.student.name[0]}
                        </div>
                        <div>
                          <p className="font-medium text-white">{app.student.name}</p>
                          <p className="text-[10px] text-slate-500">{app.student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-400 text-sm font-medium">{app.student.department || 'N/A'}</td>
                    <td className="px-6 py-4 text-slate-500 text-xs">{new Date(app.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => setSelectedApp(app)}
                        className="px-4 py-2 rounded-lg bg-white/5 text-primary text-xs font-bold hover:bg-primary hover:text-white transition-all"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {applications.length === 0 && (
            <div className="p-12 text-center text-slate-500 text-sm">
              No pending applications to review.
            </div>
          )}
        </div>

        {/* Quick Actions / Activity */}
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <button 
                onClick={() => setShowEventForm(true)}
                className="w-full p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary font-bold text-sm hover:bg-primary hover:text-white transition-all flex items-center justify-between"
              >
                Create New Event <HiOutlineCalendar />
              </button>
              <button className="w-full p-4 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-sm hover:bg-white/10 transition-all flex items-center justify-between">
                Update Club Profile <HiOutlineGlobeAlt />
              </button>
            </div>
          </div>

          <div className="glass-card p-6">
            <h2 className="text-lg font-bold mb-4">Club Health</h2>
            <div className="space-y-4">
              <HealthItem label="Recruitment" value={85} />
              <HealthItem label="Engagement" value={60} />
              <HealthItem label="Member Growth" value={45} />
            </div>
          </div>
        </div>
      </div>

      {/* Application Detail Modal (Same as before but styled for new layout) */}
      <AnimatePresence>
        {selectedApp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedApp(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl bg-[#11111a] border border-white/5 p-8 rounded-3xl overflow-y-auto max-h-[90vh] shadow-2xl"
            >
              <button onClick={() => setSelectedApp(null)} className="absolute top-6 right-6 text-slate-400 hover:text-white"><HiX className="text-2xl" /></button>
              
              <div className="flex items-center gap-6 mb-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-3xl font-bold text-primary">
                  {selectedApp.student.name[0]}
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-white">{selectedApp.student.name}</h2>
                  <p className="text-slate-400 font-medium">Candidate for Club Membership</p>
                </div>
              </div>

              <div className="space-y-10">
                <DetailSection title="Why they want to join" content={selectedApp.whyJoin} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <DetailSection title="Skills" content={selectedApp.skills || 'None listed'} />
                  <DetailSection title="Experience" content={selectedApp.experience || 'None listed'} />
                </div>

                <div className="space-y-6 pt-6 border-t border-white/5">
                  {showInterviewFields ? (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 bg-white/5 p-6 rounded-2xl border border-white/10">
                      <h3 className="text-sm font-bold text-amber-500 uppercase tracking-widest">Schedule Interview</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase text-slate-500 font-bold">Date</label>
                          <input 
                            type="date" className="w-full bg-dark/50 border border-white/10 rounded-xl px-4 py-2 text-sm outline-none focus:border-primary"
                            value={interviewDetails.date} onChange={e => setInterviewDetails({...interviewDetails, date: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase text-slate-500 font-bold">Time</label>
                          <input 
                            type="time" className="w-full bg-dark/50 border border-white/10 rounded-xl px-4 py-2 text-sm outline-none focus:border-primary"
                            value={interviewDetails.time} onChange={e => setInterviewDetails({...interviewDetails, time: e.target.value})}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase text-slate-500 font-bold">Instructions / Venue</label>
                        <textarea 
                          placeholder="e.g. Join via Zoom link... or Meet at Room 101"
                          className="w-full bg-dark/50 border border-white/10 rounded-xl px-4 py-2 text-sm outline-none focus:border-primary resize-none"
                          value={interviewDetails.notes} onChange={e => setInterviewDetails({...interviewDetails, notes: e.target.value})}
                        />
                      </div>
                      <div className="flex gap-3 pt-2">
                        <button onClick={() => handleStatusUpdate(selectedApp._id, 'interview')} disabled={!interviewDetails.date || processing} className="flex-grow py-3 rounded-xl bg-amber-500 text-black font-bold text-xs hover:bg-amber-400 transition-all">Confirm & Notify</button>
                        <button onClick={() => setShowInterviewFields(false)} className="px-6 py-3 rounded-xl bg-white/5 text-white font-bold text-xs hover:bg-white/10">Cancel</button>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="flex flex-wrap gap-4">
                      <button onClick={() => handleStatusUpdate(selectedApp._id, 'accepted')} disabled={processing} className="flex-grow min-w-[150px] flex items-center justify-center gap-2 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all disabled:opacity-50"><HiCheck /> Accept Member</button>
                      <button onClick={() => setShowInterviewFields(true)} disabled={processing} className="flex-grow min-w-[150px] flex items-center justify-center gap-2 py-4 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold transition-all disabled:opacity-50"><HiOutlineExclamationCircle /> Interview</button>
                      <button onClick={() => handleStatusUpdate(selectedApp._id, 'rejected')} disabled={processing} className="flex-grow min-w-[150px] flex items-center justify-center gap-2 py-4 rounded-2xl bg-red-600/10 border border-red-600/20 text-red-500 hover:bg-red-600/20 font-bold transition-all disabled:opacity-50"><HiBan /> Reject</button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Event Modal */}
      <AnimatePresence>
        {showEventForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowEventForm(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-[#11111a] border border-white/5 p-8 rounded-3xl z-10"
            >
              <button onClick={() => setShowEventForm(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white"><HiX className="text-2xl" /></button>
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-primary"><HiOutlineCalendar /> New Club Event</h2>
              
              <form onSubmit={handleCreateEvent} className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase text-slate-500 font-bold">Event Title *</label>
                  <input required type="text" className="input-field" placeholder="e.g. Annual Hackathon" value={newEventData.title} onChange={e => setNewEventData({...newEventData, title: e.target.value})} />
                </div>
                <div>
                  <label className="text-[10px] uppercase text-slate-500 font-bold">Description *</label>
                  <textarea required className="input-field min-h-[100px] py-2" placeholder="Tell people about the event..." value={newEventData.description} onChange={e => setNewEventData({...newEventData, description: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase text-slate-500 font-bold">Date *</label>
                    <input required type="date" className="input-field" value={newEventData.date} onChange={e => setNewEventData({...newEventData, date: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-slate-500 font-bold">Time *</label>
                    <input required type="time" className="input-field" value={newEventData.time} onChange={e => setNewEventData({...newEventData, time: e.target.value})} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase text-slate-500 font-bold">Venue *</label>
                    <input required type="text" className="input-field" placeholder="e.g. Auditorium" value={newEventData.venue} onChange={e => setNewEventData({...newEventData, venue: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-slate-500 font-bold">Category</label>
                    <select className="input-field" value={newEventData.category} onChange={e => setNewEventData({...newEventData, category: e.target.value})}>
                      <option>Workshop</option>
                      <option>Seminar</option>
                      <option>Competition</option>
                      <option>Cultural</option>
                      <option>Meetup</option>
                    </select>
                  </div>
                </div>
                <button type="submit" disabled={processing} className="neon-button w-full py-4 mt-4">
                  {processing ? 'Creating...' : 'Launch Event'}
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
  <div className="glass-card p-6 border-b-4 border-b-transparent hover:border-b-primary transition-all">
    <div className={`text-2xl mb-4 ${color}`}>{icon}</div>
    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">{label}</p>
    <p className="text-3xl font-bold text-white">{value}</p>
  </div>
);

const DetailSection = ({ title, content }) => (
  <section>
    <h3 className="text-xs font-bold uppercase tracking-widest text-primary mb-3">{title}</h3>
    <p className="text-slate-300 leading-relaxed bg-white/[0.02] p-4 rounded-xl border border-white/5 whitespace-pre-wrap">{content}</p>
  </section>
);

const HealthItem = ({ label, value }) => (
  <div>
    <div className="flex items-center justify-between text-xs mb-2">
      <span className="text-slate-400">{label}</span>
      <span className="font-bold text-white">{value}%</span>
    </div>
    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
      <div className="h-full bg-primary transition-all duration-1000" style={{ width: `${value}%` }}></div>
    </div>
  </div>
);

export default AdminDashboard;
