import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchEvents, registerForEvent } from '../api';
import { HiCalendar, HiLocationMarker, HiClock } from 'react-icons/hi';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const getEvents = async () => {
      try {
        const { data } = await fetchEvents();
        setEvents(data);
      } catch (error) {
        toast.error('Failed to load events');
      } finally {
        setLoading(false);
      }
    };
    getEvents();
  }, []);

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 neon-text">Campus Events</h1>
          <p className="text-slate-400">Join the most happening workshops, competitions, and festivals.</p>
        </header>

        {loading ? (
          <div className="space-y-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="glass-card h-48 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            {events.map((event) => (
              <EventItem key={event._id} event={event} user={user} setUser={setUser} navigate={navigate} />
            ))}
          </div>
        )}

        {!loading && events.length === 0 && (
          <div className="text-center py-24 glass-card">
            <p className="text-slate-400 text-xl">No upcoming events scheduled yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const EventItem = ({ event, user, setUser, navigate }) => {
  const [registering, setRegistering] = useState(false);
  const isRegistered = user?.registeredEvents?.some(e => e._id === event._id || e === event._id);

  const handleRegister = async () => {
    if (!user) {
      toast.error('Please login to register for events');
      navigate('/login');
      return;
    }
    setRegistering(true);
    try {
      await registerForEvent(event._id);
      toast.success(`Successfully registered for ${event.title}`);
      
      // Optimistically update user's registered events
      if (setUser && user) {
        setUser({
          ...user,
          registeredEvents: [...(user.registeredEvents || []), { _id: event._id, title: event.title, date: event.date, venue: event.venue }]
        });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to register');
    } finally {
      setRegistering(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      className="glass-card p-6 md:p-8 flex flex-col md:flex-row gap-8 items-center border-l-4 border-l-primary hover:bg-white/10 transition-all cursor-pointer"
    >
      <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-primary/10 border border-primary/20 min-w-[100px]">
        <span className="text-3xl font-bold text-primary">
          {new Date(event.date).getDate()}
        </span>
        <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
          {new Date(event.date).toLocaleString('default', { month: 'short' })}
        </span>
      </div>

      <div className="flex-grow">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-bold text-primary uppercase">{event.category}</span>
          <span className="text-slate-600">•</span>
          <span className="text-xs text-slate-400">{event.club?.name}</span>
        </div>
        <h3 className="text-2xl font-bold mb-4">{event.title}</h3>
        
        <div className="flex flex-wrap gap-6 text-slate-400 text-sm">
          <div className="flex items-center gap-2">
            <HiClock className="text-primary" /> {event.time}
          </div>
          <div className="flex items-center gap-2">
            <HiLocationMarker className="text-primary" /> {event.venue}
          </div>
        </div>
      </div>

      <button 
        onClick={handleRegister}
        disabled={isRegistered || registering}
        className={`whitespace-nowrap px-8 py-4 rounded-xl font-bold transition-all ${
          isRegistered 
          ? 'bg-green-500/20 text-green-500 border border-green-500/20 cursor-default'
          : 'neon-button disabled:opacity-50'
        }`}
      >
        {isRegistered ? 'Registered ✓' : registering ? 'Registering...' : 'Register Now'}
      </button>
    </motion.div>
  );
};

export default Events;
