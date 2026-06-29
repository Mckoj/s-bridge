import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Users, Shield, UserCheck, Trash2, CheckCircle, AlertCircle, LayoutDashboard } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ students: 0, recruiters: 0, pendingRecruiters: 0, internships: 0, applications: 0, reports: 0 });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, usersRes] = await Promise.all([
          api.get('/admin/dashboard'),
          api.get('/admin/users'),
        ]);
        if (dashRes.data.success) setStats(dashRes.data.stats);
        if (usersRes.data.success) setUsers(usersRes.data.users);
      } catch (err) {
        console.error('Admin dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const showMsg = (text, type = 'success') => {
    setActionMsg({ text, type });
    setTimeout(() => setActionMsg({ text: '', type: '' }), 3000);
  };

  const approveRecruiter = async (recruiterId) => {
    try {
      await api.put(`/admin/recruiters/${recruiterId}/approve`);
      setUsers(prev => prev.map(u =>
        u.recruiter?.id === recruiterId ? { ...u, recruiter: { ...u.recruiter, isApproved: true } } : u
      ));
      setStats(prev => ({ ...prev, pendingRecruiters: Math.max(0, prev.pendingRecruiters - 1) }));
      showMsg('Recruiter approved successfully.', 'success');
    } catch (err) {
      showMsg('Failed to approve recruiter.', 'error');
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to permanently delete this user?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers(prev => prev.filter(u => u.id !== userId));
      showMsg('User deleted successfully.', 'success');
    } catch (err) {
      showMsg('Failed to delete user.', 'error');
    }
  };

  const getRoleBadge = (role) => {
    const map = {
      STUDENT: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      RECRUITER: 'bg-amber-50 text-amber-700 border-amber-200',
      UNIVERSITY: 'bg-blue-50 text-blue-700 border-blue-200',
      ADMIN: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
    return map[role] || 'bg-slate-50 text-slate-500 border-slate-200';
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Shield className="h-6 w-6 text-emerald-600" /> System Administration
        </h1>
        <p className="text-sm text-slate-500 mt-1">Oversee all platform activity, users, and approvals.</p>
      </div>

      {actionMsg.text && (
        <div className={`flex items-center gap-2 rounded-lg p-4 text-sm border ${
          actionMsg.type === 'success'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          {actionMsg.type === 'success'
            ? <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
            : <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
          }
          {actionMsg.text}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {[
          { label: 'Students', val: stats.students, icon: Users, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Recruiters', val: stats.recruiters, icon: LayoutDashboard, color: 'text-amber-600 bg-amber-50' },
          { label: 'Pending Approvals', val: stats.pendingRecruiters, icon: UserCheck, color: 'text-rose-600 bg-rose-50' },
          { label: 'Internships', val: stats.internships, icon: Shield, color: 'text-blue-600 bg-blue-50' },
          { label: 'Applications', val: stats.applications, icon: Users, color: 'text-slate-600 bg-slate-100' },
          { label: 'Reports', val: stats.reports, icon: Users, color: 'text-emerald-600 bg-emerald-50' },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="flex items-center rounded-xl bg-white p-5 shadow-sm border border-slate-100">
              <div className={`mr-4 rounded-xl p-3 ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">{card.label}</p>
                <p className="text-xl font-bold text-slate-700 mt-0.5">{card.val}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Users Table */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
          <Users className="h-5 w-5 text-emerald-600" /> All Platform Users
        </h2>
        <div className="rounded-2xl bg-white shadow-sm border border-slate-100 overflow-hidden overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Verified</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Joined</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-4 font-medium text-slate-800">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className={`border rounded-full px-3 py-1 text-xs font-semibold ${getRoleBadge(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {user.isVerified
                      ? <span className="text-emerald-600 text-xs font-semibold">✓ Verified</span>
                      : <span className="text-slate-400 text-xs">Pending</span>
                    }
                  </td>
                  <td className="px-6 py-4 text-slate-400 text-xs">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      {user.role === 'RECRUITER' && user.recruiter && !user.recruiter.isApproved && (
                        <button onClick={() => approveRecruiter(user.recruiter.id)}
                          className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition">
                          <UserCheck className="h-3.5 w-3.5" /> Approve
                        </button>
                      )}
                      {user.role !== 'ADMIN' && (
                        <button onClick={() => deleteUser(user.id)}
                          className="flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition">
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      )}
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

export default AdminDashboard;
