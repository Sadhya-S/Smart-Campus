import { useState, useEffect } from 'react';
import { fetchEvents, createEvent, fetchMyClub } from '../api';
import { HiOutlineCalendar, HiOutlineLocationMarker, HiOutlineUserGroup, HiOutlinePlus, HiX, HiOutlineQrcode, HiOutlineDownload } from 'react-icons/hi';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import QRCode from 'react-qr-code';

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [club, setClub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [processing, setProcessing] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    venue: '',
    category: 'Workshop',
    maxAttendees: 50,
    tags: ''
  });

  const getAdminData = async () => {
    try {
      const clubRes = await fetchMyClub();
      setClub(clubRes.data);
      const { data } = await fetchEvents();
      setEvents(data.filter(e => e.club._id === clubRes.data._id));
    } catch (error) {
      console.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAdminData();
  }, []);

  const handleShowQR = (event) => {
    setSelectedEvent(event);
    setShowQR(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const payload = {
        ...formData,
        club: club._id,
        tags: formData.tags.split(',').map(tag => tag.trim())
      };
      await createEvent(payload);
      toast.success('Event created successfully!');
      setShowModal(false);
      setFormData({ title: '', description: '', date: '', time: '', venue: '', category: 'Workshop', maxAttendees: 50, tags: '' });
      getAdminData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create event');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center py-24"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Club Events</h1>
          <p className="text-slate-400">Schedule and manage your society activities.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="neon-button text-sm flex items-center gap-2"
        >
          <HiOutlinePlus /> Create Event
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {events.map((event) => (
          <div key={event._id} className="glass-card p-6 flex flex-col md:flex-row gap-8 hover:border-primary/20 transition-all group">
            <div className="w-full md:w-48 h-32 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center border border-white/5 overflow-hidden relative">
               <HiOutlineCalendar className="text-4xl text-primary/40 group-hover:scale-110 transition-transform" />
            </div>

            <div className="flex-grow space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white">{event.title}</h3>
                  <p className="text-xs text-primary font-bold uppercase tracking-widest">{event.category}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                  new Date(event.date) > new Date() ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-500/10 text-slate-500'
                }`}>
                  {new Date(event.date) > new Date() ? 'Upcoming' : 'Past'}
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <HiOutlineCalendar className="text-primary" />
                  <span>{new Date(event.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <HiOutlineLocationMarker className="text-primary" />
                  <span>{event.venue || event.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <HiOutlineUserGroup className="text-primary" />
                  <span>{event.registeredUsers?.length || 0} Registered</span>
                </div>
              </div>
            </div>

            <div className="flex flex-row md:flex-col gap-2 justify-center border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-8">
              <button 
                onClick={() => handleShowQR(event)}
                className="flex-grow px-6 py-2 rounded-xl bg-amber-500/10 text-amber-500 text-xs font-bold hover:bg-amber-500 hover:text-white transition-all flex items-center gap-2"
              >
                <HiOutlineQrcode /> Attendance QR
              </button>
              <button className="flex-grow px-6 py-2 rounded-xl bg-white/5 text-xs font-bold hover:bg-white/10 transition-all">Edit</button>
              <button className="flex-grow px-6 py-2 rounded-xl bg-red-500/10 text-red-500 text-xs font-bold hover:bg-red-500 hover:text-white transition-all">Cancel</button>
            </div>
          </div>
        ))}

        {events.length === 0 && (
          <div className="py-24 text-center glass-card">
            <p className="text-slate-500">No events scheduled yet for {club?.name}.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showQR && selectedEvent && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowQR(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-sm bg-white p-10 rounded-[3rem] text-center shadow-2xl"
            >
              <button onClick={() => setShowQR(false)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-900 transition-colors">
                <HiX className="text-2xl" />
              </button>
              
              <div className="mb-8">
                <h3 className="text-2xl font-black text-slate-900 leading-tight">{selectedEvent.title}</h3>
                <p className="text-sm text-slate-500 font-medium mt-2">Scan to mark your attendance</p>
              </div>

              <div className="bg-slate-50 p-6 rounded-[2rem] inline-block border-4 border-slate-100 mb-8">
                <QRCode 
                  value={`${window.location.origin}/events/${selectedEvent._id}`}
                  size={200}
                  level="H"
                  className="mx-auto"
                />
              </div>

              <div className="space-y-4">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Smart Campus Identity System</p>
                <div className="flex gap-2">
                   <button className="flex-grow py-4 rounded-2xl bg-slate-900 text-white font-bold text-sm hover:bg-black transition-all flex items-center justify-center gap-2">
                     <HiOutlineDownload /> Save QR Code
                   </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl bg-[#11111a] border border-white/5 p-8 rounded-3xl overflow-y-auto max-h-[90vh] shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-white">Post New Event</h2>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white"><HiX className="text-2xl" /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-slate-500">Event Title</label>
                  <input 
                    required type="text" placeholder="e.g. Annual Tech Symposium"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary outline-none transition-all"
                    value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-500 text-amber-500">Date</label>
                    <input 
                      required type="date"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary outline-none transition-all"
                      value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-500 text-amber-500">Time</label>
                    <input 
                      required type="time"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary outline-none transition-all"
                      value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-slate-500">Venue / Location</label>
                  <input 
                    required type="text" placeholder="e.g. Main Auditorium"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary outline-none transition-all"
                    value={formData.venue} onChange={e => setFormData({...formData, venue: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-slate-500">Description</label>
                  <textarea 
                    required rows="4" placeholder="Describe your event..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary outline-none transition-all resize-none"
                    value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-500">Category</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary outline-none transition-all appearance-none"
                      value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                    >
                      <option value="Workshop">Workshop</option>
                      <option value="Competition">Competition</option>
                      <option value="Seminar">Seminar</option>
                      <option value="Cultural">Cultural</option>
                      <option value="Social">Social</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-500">Max Capacity</label>
                    <input 
                      type="number"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary outline-none transition-all"
                      value={formData.maxAttendees} onChange={e => setFormData({...formData, maxAttendees: e.target.value})}
                    />
                  </div>
                </div>

                <button 
                  disabled={processing}
                  className="w-full py-4 rounded-2xl bg-primary text-white font-bold text-lg hover:bg-primary/80 transition-all disabled:opacity-50 mt-4"
                >
                  {processing ? 'Posting...' : 'Post Event Now'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminEvents;
