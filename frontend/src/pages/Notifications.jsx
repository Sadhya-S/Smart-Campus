import { useState, useEffect } from 'react';
import { fetchNotifications, markNotificationRead, markAllRead } from '../api';
import { HiOutlineBell, HiOutlineClock, HiOutlineInbox, HiOutlineCheckCircle, HiOutlineExclamationCircle } from 'react-icons/hi';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const getNotifications = async () => {
    try {
      const { data } = await fetchNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error('Failed to mark read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllRead();
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error('Failed to mark all read');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-4xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 neon-text">Your Notifications</h1>
            <p className="text-slate-400">Stay updated with your club applications and campus events.</p>
          </div>
          {notifications.some(n => !n.read) && (
            <button 
              onClick={handleMarkAllRead}
              className="px-6 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-sm font-bold flex items-center gap-2"
            >
              <HiOutlineCheckCircle /> Mark all as read
            </button>
          )}
        </header>

        <div className="space-y-4">
          {notifications.length > 0 ? (
            notifications.map((notif, index) => (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                key={notif._id}
                onClick={() => !notif.read && handleMarkRead(notif._id)}
                className={`glass-card p-6 flex flex-col md:flex-row gap-6 items-start md:items-center border-l-4 transition-all ${
                  !notif.read ? 'border-primary bg-primary/5' : 'border-white/5 opacity-70'
                }`}
              >
                <div className={`p-4 rounded-2xl ${
                  notif.type === 'application' ? 'bg-blue-500/10 text-blue-500' :
                  notif.type === 'interview' ? 'bg-yellow-500/10 text-yellow-500' :
                  notif.type === 'event' ? 'bg-green-500/10 text-green-500' :
                  'bg-slate-500/10 text-slate-500'
                }`}>
                  {notif.type === 'application' ? <HiOutlineInbox className="text-2xl" /> :
                   notif.type === 'interview' ? <HiOutlineExclamationCircle className="text-2xl" /> :
                   <HiOutlineBell className="text-2xl" />}
                </div>

                <div className="flex-grow">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold text-lg">{notif.title}</h3>
                    {!notif.read && <span className="bg-primary px-2 py-0.5 rounded text-[10px] font-bold uppercase">New</span>}
                  </div>
                  <p className="text-slate-400 text-sm leading-relaxed mb-3">
                    {notif.message}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <HiOutlineClock />
                    {format(new Date(notif.createdAt), 'PPpp')}
                  </div>
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto pt-4 md:pt-0 border-t md:border-0 border-white/5">
                  {!notif.read && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleMarkRead(notif._id); }}
                      className="text-xs text-primary font-bold uppercase tracking-widest hover:underline"
                    >
                      Mark read
                    </button>
                  )}
                  {notif.link && (
                    <button className="neon-button text-xs py-2 px-4 whitespace-nowrap">
                      View Details
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-24 glass-card">
              <div className="w-20 h-20 mx-auto rounded-full bg-white/5 flex items-center justify-center mb-6">
                <HiOutlineBell className="text-4xl text-slate-600" />
              </div>
              <p className="text-slate-400 text-xl font-medium">You're all caught up!</p>
              <p className="text-slate-600 mt-2">New notifications will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;
