import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchNotifications, markNotificationRead, markAllRead } from '../api';
import { HiBell, HiOutlineClock, HiOutlineInbox } from 'react-icons/hi';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

const NotificationsDropdown = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);

  const getNotifications = async () => {
    try {
      const { data } = await fetchNotifications();
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.read).length);
    } catch (error) {
      console.error('Failed to fetch notifications');
    }
  };

  useEffect(() => {
    getNotifications();
    const interval = setInterval(getNotifications, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      getNotifications();
    } catch (error) {
      console.error('Failed to mark read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllRead();
      getNotifications();
    } catch (error) {
      console.error('Failed to mark all read');
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
      >
        <HiBell className="text-xl" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-dark">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {showDropdown && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setShowDropdown(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-4 w-80 md:w-96 glass-card z-50 overflow-hidden"
            >
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <h3 className="font-bold">Notifications</h3>
                {unreadCount > 0 && (
                  <button 
                    onClick={handleMarkAllRead}
                    className="text-xs text-primary hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-[400px] overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.slice(0, 10).map((notif) => (
                    <div 
                      key={notif._id}
                      onClick={() => !notif.read && handleMarkRead(notif._id)}
                      className={`p-4 border-b border-white/5 cursor-pointer hover:bg-white/5 transition-colors ${!notif.read ? 'bg-primary/5' : ''}`}
                    >
                      <div className="flex gap-3">
                        <div className={`p-2 rounded-lg h-fit ${
                          notif.type === 'application' ? 'bg-blue-500/10 text-blue-500' :
                          notif.type === 'interview' ? 'bg-yellow-500/10 text-yellow-500' :
                          notif.type === 'event' ? 'bg-green-500/10 text-green-500' :
                          'bg-slate-500/10 text-slate-500'
                        }`}>
                          <HiOutlineInbox />
                        </div>
                        <div className="flex-grow">
                          <p className={`text-sm ${!notif.read ? 'font-bold' : 'text-slate-300'}`}>
                            {notif.title}
                          </p>
                          <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                            {notif.message}
                          </p>
                          <div className="flex items-center gap-1 mt-2 text-[10px] text-slate-500">
                            <HiOutlineClock />
                            {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                          </div>
                        </div>
                        {!notif.read && (
                          <div className="w-2 h-2 rounded-full bg-primary mt-1 shadow-[0_0_8px_rgba(255,255,255,0.5)]"></div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-slate-500 text-sm">
                    No notifications yet.
                  </div>
                )}
              </div>

              <Link 
                to="/notifications" 
                onClick={() => setShowDropdown(false)}
                className="block p-4 text-center text-sm font-bold text-slate-400 hover:text-white transition-colors border-t border-white/5"
              >
                View all notifications
              </Link>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationsDropdown;
