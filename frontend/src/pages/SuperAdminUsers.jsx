import { useState, useEffect } from 'react';
import { fetchAllUsers, updateUserRole } from '../api';
import { HiOutlineUser, HiOutlineMail, HiOutlineBadgeCheck, HiOutlineShieldCheck, HiOutlineTrash } from 'react-icons/hi';
import { toast } from 'react-hot-toast';

const SuperAdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const getUsers = async () => {
    try {
      const { data } = await fetchAllUsers();
      setUsers(data);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    setProcessing(true);
    try {
      await updateUserRole(userId, { role: newRole });
      toast.success(`User role updated to ${newRole}`);
      getUsers();
    } catch (error) {
      toast.error('Failed to update role');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center py-24"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">User Management</h1>
        <p className="text-slate-400">Manage permissions and roles for all campus users.</p>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-500 text-[10px] uppercase tracking-widest border-b border-white/5">
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">University</th>
                <th className="px-6 py-4">Department / ID</th>
                <th className="px-6 py-4">Current Role</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                        u.role === 'superadmin' ? 'bg-amber-500/20 text-amber-500' :
                        u.role === 'admin' ? 'bg-primary/20 text-primary' :
                        'bg-slate-500/20 text-slate-500'
                      }`}>
                        {u.name[0]}
                      </div>
                      <div>
                        <p className="font-medium text-white">{u.name}</p>
                        <p className="text-[10px] text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-300 font-medium">{u.university}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-300 font-medium">{u.department || 'N/A'}</p>
                    <p className="text-[10px] text-slate-500">{u.studentId || 'No ID'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-2 items-start">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${
                        u.role === 'superadmin' ? 'bg-amber-500/10 text-amber-500' :
                        u.role === 'admin' ? 'bg-primary/10 text-primary' :
                        'bg-slate-500/10 text-slate-500'
                      }`}>
                        {u.role}
                      </span>
                      {u.adminRequest && (
                        <div className="mt-1">
                          <span className="px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest bg-accent/20 text-accent animate-pulse inline-block mb-1">
                            Admin Requested
                          </span>
                          {u.adminRequestReason && (
                            <p className="text-[10px] text-slate-400 italic max-w-[150px] truncate" title={u.adminRequestReason}>
                              "{u.adminRequestReason}"
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {u.role === 'student' && (
                        <button 
                          disabled={processing}
                          onClick={() => handleRoleChange(u._id, 'admin')}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                            u.adminRequest 
                            ? 'bg-accent text-white hover:bg-accent/80 shadow-[0_0_15px_rgba(var(--color-accent),0.5)]' 
                            : 'bg-primary/10 text-primary hover:bg-primary hover:text-white'
                          }`}
                        >
                          {u.adminRequest ? 'Approve Admin' : 'Grant Admin'}
                        </button>
                      )}
                      {u.role === 'admin' && (
                        <button 
                          disabled={processing}
                          onClick={() => handleRoleChange(u._id, 'student')}
                          className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 text-[10px] font-bold hover:bg-red-500 hover:text-white transition-all"
                        >
                          Revoke Admin
                        </button>
                      )}
                      <button className="p-2 rounded-lg bg-white/5 text-slate-500 hover:text-white transition-all">
                        <HiOutlineTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminUsers;
