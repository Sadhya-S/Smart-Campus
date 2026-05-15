import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchClubById, applyToClub, fetchClubEvents } from '../api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { HiOutlineUserGroup, HiOutlineGlobeAlt, HiOutlineMail, HiOutlineLocationMarker, HiX } from 'react-icons/hi';

const ClubDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [club, setClub] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    whyJoin: '',
    skills: '',
    experience: '',
    portfolioUrl: '',
    cvUrl: ''
  });

  useEffect(() => {
    const getClub = async () => {
      try {
        const [clubRes, eventsRes] = await Promise.all([
          fetchClubById(id),
          fetchClubEvents(id)
        ]);
        setClub(clubRes.data);
        setEvents(eventsRes.data);
      } catch (error) {
        toast.error('Failed to load club details');
        navigate('/clubs');
      } finally {
        setLoading(false);
      }
    };
    getClub();
  }, [id, navigate]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to apply');
      navigate('/login');
      return;
    }

    setSubmitting(true);
    try {
      await applyToClub({
        clubId: id,
        ...formData
      });
      toast.success('Application submitted successfully!');
      setShowApplyModal(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Banner */}
        <div className="h-64 md:h-80 rounded-3xl overflow-hidden relative mb-12 border border-white/10 glass-card">
          {club.banner ? (
            <img src={club.banner} alt={club.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center">
              <span className="text-9xl font-black opacity-10">{club.name[0]}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-dark/80 via-transparent to-transparent"></div>
          <div className="absolute bottom-8 left-8 flex items-end gap-6">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl border-4 border-dark bg-primary/20 backdrop-blur-xl flex items-center justify-center font-bold text-4xl overflow-hidden">
              {club.logo ? <img src={club.logo} alt="" className="w-full h-full object-cover" /> : club.name[0]}
            </div>
            <div className="mb-2">
              <span className="bg-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-3 inline-block">
                {club.category}
              </span>
              <h1 className="text-4xl md:text-5xl font-bold">{club.name}</h1>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="md:col-span-2 space-y-8">
            <section className="glass-card p-8">
              <h2 className="text-2xl font-bold mb-4">About the Club</h2>
              <p className="text-slate-400 leading-relaxed whitespace-pre-wrap">
                {club.description}
              </p>
            </section>

            {club.achievements?.length > 0 && (
              <section className="glass-card p-8">
                <h2 className="text-2xl font-bold mb-4">Achievements</h2>
                <ul className="space-y-3">
                  {club.achievements.map((ach, i) => (
                    <li key={i} className="flex items-center gap-3 text-slate-400">
                      <span className="w-2 h-2 rounded-full bg-primary"></span>
                      {ach}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {events.length > 0 && (
              <section className="glass-card p-8">
                <h2 className="text-2xl font-bold mb-4">Upcoming & Past Events</h2>
                <div className="space-y-4">
                  {events.map((event) => (
                    <div key={event._id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all cursor-pointer" onClick={() => navigate(`/events/${event._id}`)}>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center text-secondary font-bold text-xl">
                          {event.title[0]}
                        </div>
                        <div>
                          <p className="font-bold text-white">{event.title}</p>
                          <p className="text-xs text-slate-400">
                            {new Date(event.date).toLocaleDateString()} at {event.time}
                          </p>
                        </div>
                      </div>
                      <span className="text-secondary text-sm font-bold">View →</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            <div className="glass-card p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary/10 text-primary border border-primary/20">
                  <HiOutlineUserGroup className="text-2xl" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Members</p>
                  <p className="text-xl font-bold">{club.memberCount || 0} Members</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-secondary/10 text-secondary border border-secondary/20">
                  <HiOutlineLocationMarker className="text-2xl" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Venue</p>
                  <p className="text-lg font-bold">{club.venue || 'TBA'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-accent/10 text-accent border border-accent/20">
                  <HiOutlineMail className="text-2xl" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Contact</p>
                  <p className="text-sm font-bold truncate max-w-[150px]">{club.contactEmail}</p>
                </div>
              </div>

              {(() => {
                const isMember = user?.joinedClubs?.some(c => c._id === club._id || c === club._id);
                
                if (isMember) {
                  return (
                    <button disabled className="w-full py-4 rounded-xl font-bold bg-green-500/20 text-green-500 border border-green-500/20 cursor-default">
                      Already a Member ✓
                    </button>
                  );
                }
                
                return (
                  <button 
                    onClick={() => setShowApplyModal(true)}
                    disabled={!club.isRecruiting}
                    className={`w-full py-4 rounded-xl font-bold transition-all ${
                      club.isRecruiting 
                      ? 'neon-button' 
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
                    }`}
                  >
                    {club.isRecruiting ? 'Apply to Join' : 'Not Recruiting'}
                  </button>
                );
              })()}
            </div>

            {club.socialLinks && (
              <div className="glass-card p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <HiOutlineGlobeAlt className="text-primary" /> Online Presence
                </h3>
                <div className="flex flex-wrap gap-3">
                  {Object.entries(club.socialLinks).map(([platform, link]) => (
                    link && (
                      <a key={platform} href={link} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-all">
                        {platform}
                      </a>
                    )
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <AnimatePresence>
        {showApplyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowApplyModal(false)}
              className="absolute inset-0 bg-dark/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg glass-card p-8 overflow-y-auto max-h-[90vh]"
            >
              <button 
                onClick={() => setShowApplyModal(false)}
                className="absolute top-6 right-6 text-slate-400 hover:text-white"
              >
                <HiX className="text-2xl" />
              </button>

              <h2 className="text-3xl font-bold mb-2">Join {club.name}</h2>
              <p className="text-slate-400 mb-8">Tell us why you'd be a great fit for our community.</p>

              <form onSubmit={handleApply} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2">Why do you want to join? *</label>
                  <textarea 
                    required
                    className="input-field min-h-[120px] py-3"
                    placeholder="Describe your motivation..."
                    value={formData.whyJoin}
                    onChange={(e) => setFormData({...formData, whyJoin: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2">Key Skills</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="e.g. React, Python, UI Design..."
                    value={formData.skills}
                    onChange={(e) => setFormData({...formData, skills: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2">Relevant Experience</label>
                  <textarea 
                    className="input-field min-h-[80px] py-3"
                    placeholder="Past projects or roles..."
                    value={formData.experience}
                    onChange={(e) => setFormData({...formData, experience: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2">Portfolio/GitHub Link</label>
                  <input 
                    type="url" 
                    className="input-field" 
                    placeholder="https://yourportfolio.com"
                    value={formData.portfolioUrl}
                    onChange={(e) => setFormData({...formData, portfolioUrl: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2">CV/Resume Link (Google Drive/Dropbox)</label>
                  <input 
                    type="url" 
                    className="input-field" 
                    placeholder="https://drive.google.com/..."
                    value={formData.cvUrl}
                    onChange={(e) => setFormData({...formData, cvUrl: e.target.value})}
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={submitting}
                  className="neon-button w-full py-4 disabled:opacity-50"
                >
                  {submitting ? 'Submitting Application...' : 'Submit Application'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ClubDetails;
