import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { Briefcase, Users, CheckCircle, Clock, PlusCircle, ChevronRight, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ postings: 0, total: 0, pending: 0, accepted: 0 });
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appRes, internRes] = await Promise.all([
          api.get('/applications'),
          api.get('/internships')
        ]);

        if (appRes.data.success) {
          const apps = appRes.data.applications;
          setStats(prev => ({
            ...prev,
            total: apps.length,
            pending: apps.filter(a => a.status === 'PENDING' || a.status === 'REVIEWING').length,
            accepted: apps.filter(a => a.status === 'ACCEPTED').length
          }));
          setRecentApplications(apps.slice(0, 6));
        }

        if (internRes.data.success) {
          // Count only this recruiter's internships
          setStats(prev => ({ ...prev, postings: internRes.data.internships.length }));
        }
      } catch (err) {
        console.error('Recruiter dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getStatusBadge = (status) => {
    const map = {
      PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
      REVIEWING: 'bg-blue-50 text-blue-700 border-blue-200',
      ACCEPTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
      WITHDRAWN: 'bg-slate-50 text-slate-500 border-slate-200',
    };
    return map[status] || 'bg-slate-50 text-slate-500 border-slate-200';
  };

  const updateStatus = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}`, { status });
      setRecentApplications(prev =>
        prev.map(a => a.id === appId ? { ...a, status } : a)
      );
    } catch (err) {
      console.error('Status update error:', err);
    }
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {user?.profile?.companyName || 'Recruiter'} Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">Manage your internship postings and incoming applications.</p>
        </div>
        <Link
          to="/recruiter/post-internship"
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-emerald-700 transition"
        >
          <PlusCircle className="h-4 w-4" /> Post Internship
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Active Postings', val: stats.postings, icon: Briefcase, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Total Applicants', val: stats.total, icon: Users, color: 'text-slate-600 bg-slate-100' },
          { label: 'Awaiting Review', val: stats.pending, icon: Clock, color: 'text-amber-600 bg-amber-50' },
          { label: 'Accepted', val: stats.accepted, icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50' },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="flex items-center rounded-xl bg-white p-6 shadow-sm border border-slate-100">
              <div className={`mr-4 rounded-xl p-3 ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-400">{card.label}</p>
                <p className="text-2xl font-semibold text-slate-700 mt-1">{card.val}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Applications */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-600" /> Recent Applications
          </h2>
          <Link to="/recruiter/applications" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
            View all <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-2xl bg-white shadow-sm border border-slate-100 overflow-hidden">
          {recentApplications.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-400">
              No applications received yet. Post an internship to start receiving candidates.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Candidate</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Internship</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Match</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentApplications.map(app => (
                  <tr key={app.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800">
                        {app.student?.firstName} {app.student?.lastName}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{app.student?.programme || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-600 font-medium">{app.internship?.title}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 border rounded-full px-2.5 py-1 text-xs font-semibold ${
                        app.matchScore >= 75 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        app.matchScore >= 50 ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        'bg-slate-50 text-slate-500 border-slate-200'
                      }`}>
                        <Award className="h-3 w-3" />
                        {(app.matchScore || 0).toFixed(0)}%
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`border rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadge(app.status)}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {app.status === 'PENDING' && (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => updateStatus(app.id, 'ACCEPTED')}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => updateStatus(app.id, 'REJECTED')}
                            className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecruiterDashboard;
