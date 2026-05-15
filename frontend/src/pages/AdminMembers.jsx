import { useState, useEffect } from 'react';
import { fetchMyClub } from '../api';
import { HiOutlineUser, HiOutlineMail, HiOutlineAcademicCap, HiOutlineCalendar } from 'react-icons/hi';

const AdminMembers = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getMembers = async () => {
      try {
        const { data } = await fetchMyClub();
        setMembers(data.members || []);
      } catch (error) {
        console.error('Failed to fetch members');
      } finally {
        setLoading(false);
      }
    };
    getMembers();
  }, []);

  if (loading) return <div className="flex items-center justify-center py-24"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Club Members</h1>
          <p className="text-slate-400">Managing your active community members.</p>
        </div>
        <button className="neon-button text-sm">Add Member</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member) => (
          <div key={member._id} className="glass-card p-6 group hover:border-primary/30 transition-all">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-xl font-bold text-primary group-hover:bg-primary group-hover:text-white transition-all">
                {member.name[0]}
              </div>
              <div>
                <h3 className="font-bold text-white">{member.name}</h3>
                <p className="text-xs text-slate-500">{member.role || 'Member'}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <HiOutlineMail className="text-primary" />
                <span>{member.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <HiOutlineAcademicCap className="text-primary" />
                <span>{member.department || 'General'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <HiOutlineCalendar className="text-primary" />
                <span>Joined {new Date(member.createdAt || Date.now()).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-white/5 flex gap-2">
              <button className="flex-grow py-2 rounded-lg bg-white/5 text-xs font-bold hover:bg-white/10 transition-all">View Profile</button>
              <button className="px-4 py-2 rounded-lg bg-red-500/10 text-red-500 text-xs font-bold hover:bg-red-500 hover:text-white transition-all text-center">Remove</button>
            </div>
          </div>
        ))}

        {members.length === 0 && (
          <div className="col-span-full py-24 text-center glass-card">
            <p className="text-slate-500">No members found in your club yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminMembers;
