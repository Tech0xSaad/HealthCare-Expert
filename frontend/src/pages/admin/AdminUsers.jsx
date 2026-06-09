import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, Search, Filter, Mail, Shield,
  UserCheck, UserMinus, ChevronLeft, Calendar,
  Clock, MoreHorizontal
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { adminService } from '../../services';
import { LoadingSpinner, PageHeader } from '../../components/UI';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers({ page, limit: 10, search });
      setUsers(res.data.data.users);
      setTotal(res.data.data.total);
    } catch (err) {
      toast.error('Failed to load user database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 500);
    return () => clearTimeout(timer);
  }, [page, search]);

  const toggleStatus = async (user) => {
    try {
      await adminService.toggleUserStatus(user.id, !user.is_active);
      toast.success(`User ${user.is_active ? 'deactivated' : 'activated'}`);
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update user status');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <Navbar />
      <div className="pt-16">
        <div className="page-container">
          <div className="flex items-center gap-4 mb-6">
            <Link to="/admin" className="p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors text-slate-400">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <PageHeader 
              title="User Management" 
              subtitle="Monitor and control user access across the system"
            />
          </div>

          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search by name or email..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>

          {loading && page === 1 ? (
            <LoadingSpinner text="Querying user records..." />
          ) : (
            <div className="glass-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>User Info</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Last Login</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold text-xs">
                              {user.full_name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-white text-sm">{user.full_name}</div>
                              <div className="text-[10px] text-slate-500">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`badge text-[10px] ${user.role === 'admin' ? 'badge-purple' : 'badge-blue'}`}>
                            {user.role?.toUpperCase()}
                          </span>
                        </td>
                        <td>
                          {user.is_active ? (
                            <span className="badge-green text-[10px]">ACTIVE</span>
                          ) : (
                            <span className="badge-red text-[10px]">BANNED</span>
                          )}
                        </td>
                        <td>
                          <div className="flex items-center gap-1.5 text-slate-400 text-[10px]">
                            <Clock className="w-3 h-3" />
                            {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-1.5 text-slate-500 text-[10px]">
                            <Calendar className="w-3 h-3" />
                            {new Date(user.created_at).toLocaleDateString()}
                          </div>
                        </td>
                        <td>
                          <button 
                            onClick={() => toggleStatus(user)}
                            className={`p-2 rounded-lg transition-colors ${
                              user.is_active 
                                ? 'text-slate-400 hover:text-red-400 hover:bg-red-500/5' 
                                : 'text-slate-400 hover:text-green-400 hover:bg-green-500/5'
                            }`}
                            title={user.is_active ? 'Deactivate' : 'Activate'}
                          >
                            {user.is_active ? <UserMinus className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {users.length === 0 && (
                <div className="p-12 text-center text-slate-500">
                  No users found.
                </div>
              )}

              {/* Pagination */}
              {total > 10 && (
                <div className="p-4 border-t border-white/5 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Showing {users.length} of {total} users</span>
                  <div className="flex gap-2">
                    <button 
                      disabled={page === 1}
                      onClick={() => setPage(p => p - 1)}
                      className="btn-secondary py-1 px-3 text-xs disabled:opacity-50"
                    >
                      Prev
                    </button>
                    <button 
                      disabled={page >= Math.ceil(total / 10)}
                      onClick={() => setPage(p => p + 1)}
                      className="btn-secondary py-1 px-3 text-xs disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
