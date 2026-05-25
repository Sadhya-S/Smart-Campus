import { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { HiOutlineUsers, HiOutlineUserGroup, HiOutlineCalendar, HiOutlineInbox, HiOutlineTrendingUp, HiOutlineChartBar } from 'react-icons/hi';

const ANALYTICS_URL = (() => {
  const url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  return (url.endsWith('/api') ? url : `${url}/api`) + '/analytics';
})();
const token = () => localStorage.getItem('token');

const Analytics = () => {
  const [overview, setOverview] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [topClubs, setTopClubs] = useState([]);
  const [appStats, setAppStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token()}` };
    Promise.all([
      fetch(`${ANALYTICS_URL}/overview`, { headers }).then(r => r.json()),
      fetch(`${ANALYTICS_URL}/monthly`, { headers }).then(r => r.json()),
      fetch(`${ANALYTICS_URL}/top-clubs`, { headers }).then(r => r.json()),
      fetch(`${ANALYTICS_URL}/applications`, { headers }).then(r => r.json()),
    ]).then(([ov, mo, clubs, apps]) => {
      setOverview(ov);
      setMonthly(mo);
      setTopClubs(clubs);
      setAppStats(apps);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-white">Platform Analytics</h1>
        <p className="text-slate-400">Real-time insights across the entire Smart Campus ecosystem.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<HiOutlineUsers />} label="Total Users" value={overview?.totalUsers} color="text-blue-500" bg="bg-blue-500/10" />
        <StatCard icon={<HiOutlineUserGroup />} label="Total Clubs" value={overview?.totalClubs} color="text-purple-500" bg="bg-purple-500/10" />
        <StatCard icon={<HiOutlineCalendar />} label="Total Events" value={overview?.totalEvents} color="text-emerald-500" bg="bg-emerald-500/10" />
        <StatCard icon={<HiOutlineInbox />} label="Applications" value={overview?.totalApplications} color="text-amber-500" bg="bg-amber-500/10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Monthly Growth Line Chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <HiOutlineTrendingUp className="text-primary" /> Monthly Growth
          </h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#11111a', border: '1px solid #ffffff10', borderRadius: '12px', color: '#e2e8f0' }} />
              <Legend />
              <Line type="monotone" dataKey="users" stroke="#6366f1" strokeWidth={2} dot={false} name="New Users" />
              <Line type="monotone" dataKey="events" stroke="#10b981" strokeWidth={2} dot={false} name="Events" />
              <Line type="monotone" dataKey="applications" stroke="#f59e0b" strokeWidth={2} dot={false} name="Applications" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Application Status Pie */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-bold text-white mb-6">Application Status</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={appStats} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                {appStats.map((_, index) => (
                  <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#11111a', border: '1px solid #ffffff10', borderRadius: '12px', color: '#e2e8f0' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {appStats.map((stat, i) => (
              <div key={stat.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}></div>
                  <span className="text-slate-400 capitalize">{stat.name}</span>
                </div>
                <span className="font-bold text-white">{stat.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Clubs Bar Chart */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <HiOutlineChartBar className="text-primary" /> Most Popular Clubs (by Members)
        </h2>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={topClubs} barSize={32}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
            <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: '#11111a', border: '1px solid #ffffff10', borderRadius: '12px', color: '#e2e8f0' }} />
            <Bar dataKey="memberCount" fill="#6366f1" radius={[6, 6, 0, 0]} name="Members" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* User Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 text-center">
          <p className="text-4xl font-bold text-blue-500">{overview?.studentCount}</p>
          <p className="text-slate-500 text-sm mt-1">Students</p>
        </div>
        <div className="glass-card p-6 text-center">
          <p className="text-4xl font-bold text-purple-500">{overview?.adminCount}</p>
          <p className="text-slate-500 text-sm mt-1">Club Admins</p>
        </div>
        <div className="glass-card p-6 text-center">
          <p className="text-4xl font-bold text-amber-500">{overview?.pendingApps}</p>
          <p className="text-slate-500 text-sm mt-1">Pending Applications</p>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color, bg }) => (
  <div className="glass-card p-6">
    <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center text-2xl ${color} mb-4`}>{icon}</div>
    <p className="text-slate-500 text-[10px] uppercase tracking-widest font-bold">{label}</p>
    <p className="text-3xl font-bold text-white mt-1">{value ?? '—'}</p>
  </div>
);

export default Analytics;
