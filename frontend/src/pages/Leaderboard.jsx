import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiOutlineDownload, HiOutlineBadgeCheck, HiOutlineQrcode } from 'react-icons/hi';

const API = (() => {
  const url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  return url.endsWith('/api') ? url : `${url}/api`;
})();
const token = () => localStorage.getItem('token');

const Leaderboard = () => {
  const [leaders, setLeaders] = useState([]);
  const [myStats, setMyStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const BADGE_META = {
    event_master:    { icon: '🎯', name: 'Event Master',    color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    leadership_star: { icon: '⭐', name: 'Leadership Star', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    joiner:          { icon: '🌐', name: 'Campus Explorer', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    top_applicant:   { icon: '🚀', name: 'Go-Getter',       color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
    active_member:   { icon: '💎', name: 'Active Member',   color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
  };

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token()}` };
    Promise.all([
      fetch(`${API}/leaderboard`, { headers }).then(r => r.json()),
      fetch(`${API}/leaderboard/my-stats`, { headers }).then(r => r.json()),
    ]).then(([lb, stats]) => {
      setLeaders(Array.isArray(lb) ? lb : []);
      setMyStats(stats);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      {/* My Stats Banner */}
      {myStats?.user && (
        <div className="glass-card p-6 flex flex-col md:flex-row items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center text-3xl font-bold text-primary">
            {myStats.user.name[0]}
          </div>
          <div className="flex-grow">
            <p className="text-xs text-slate-500 uppercase tracking-widest">Your Rank</p>
            <h2 className="text-2xl font-bold text-white">#{myStats.rank} — {myStats.user.name}</h2>
            <div className="flex flex-wrap gap-2 mt-2">
              {(myStats.user.badges || []).map(b => {
                const meta = BADGE_META[b];
                return meta ? (
                  <span key={b} className={`px-3 py-1 rounded-full border text-[10px] font-bold ${meta.color}`}>
                    {meta.icon} {meta.name}
                  </span>
                ) : null;
              })}
              {(myStats.user.badges || []).length === 0 && (
                <span className="text-slate-600 text-xs">No badges yet — participate to earn them!</span>
              )}
            </div>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-primary">{myStats.user.points || 0}</p>
            <p className="text-xs text-slate-500">Points</p>
          </div>
        </div>
      )}

      {/* Top 3 Podium */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-8 text-center">🏆 Top Performers</h2>
        <div className="flex items-end justify-center gap-4">
          {leaders[1] && <PodiumCard user={leaders[1]} rank={2} />}
          {leaders[0] && <PodiumCard user={leaders[0]} rank={1} elevated />}
          {leaders[2] && <PodiumCard user={leaders[2]} rank={3} />}
        </div>
      </div>

      {/* Rankings Table */}
      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <h3 className="text-lg font-bold text-white">Full Rankings</h3>
        </div>
        <div className="divide-y divide-white/5">
          {leaders.map((u, i) => (
            <motion.div key={u._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
              className="px-6 py-4 flex items-center gap-4 hover:bg-white/[0.02] transition-colors">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                i === 0 ? 'bg-amber-500/20 text-amber-400' : i === 1 ? 'bg-slate-400/20 text-slate-400' : i === 2 ? 'bg-orange-500/20 text-orange-400' : 'bg-white/5 text-slate-500'
              }`}>{i < 3 ? ['🥇','🥈','🥉'][i] : `#${i+1}`}</div>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center font-bold text-primary">{u.name[0]}</div>
              <div className="flex-grow">
                <p className="font-semibold text-white">{u.name}</p>
                <p className="text-xs text-slate-500">{u.department || 'Student'}</p>
              </div>
              <div className="flex gap-1">{(u.badges || []).slice(0, 3).map(b => BADGE_META[b] ? <span key={b}>{BADGE_META[b].icon}</span> : null)}</div>
              <div className="text-right">
                <p className="font-bold text-primary text-lg">{u.points || 0}</p>
                <p className="text-[10px] text-slate-600">pts</p>
              </div>
            </motion.div>
          ))}
          {leaders.length === 0 && <div className="p-12 text-center text-slate-500">No students on the leaderboard yet.</div>}
        </div>
      </div>

      {/* Badge Legend */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-bold text-white mb-4">🏅 Achievement Badges</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.values(BADGE_META).map(b => (
            <div key={b.name} className={`p-4 rounded-xl border text-center ${b.color}`}>
              <div className="text-3xl mb-2">{b.icon}</div>
              <p className="text-xs font-bold">{b.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const PodiumCard = ({ user, rank, elevated = false }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * rank }}
    className={`glass-card p-6 text-center flex flex-col items-center gap-3 ${elevated ? 'w-48' : 'w-36'}`}
    style={{ order: rank === 1 ? 1 : rank === 2 ? 0 : 2 }}>
    <div className="text-4xl">{rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}</div>
    <div className={`${elevated ? 'w-16 h-16 text-2xl' : 'w-12 h-12 text-lg'} rounded-xl bg-primary/10 flex items-center justify-center font-bold text-primary`}>{user.name[0]}</div>
    <div>
      <p className={`font-bold text-white ${elevated ? 'text-base' : 'text-sm'}`}>{user.name}</p>
      <p className="text-[10px] text-slate-500">{user.department || 'Student'}</p>
    </div>
    <p className={`font-bold ${elevated ? 'text-2xl text-primary' : 'text-lg text-slate-300'}`}>{user.points || 0} <span className="text-xs font-normal text-slate-500">pts</span></p>
  </motion.div>
);

export default Leaderboard;
