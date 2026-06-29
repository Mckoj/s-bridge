import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Users, Award, Clock, CheckCircle, XCircle, Eye, Filter } from 'lucide-react';

const RecruiterApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);
      try {
        const params = filter ? `?status=${filter}` : '';
        const res = await api.get(`/applications${params}`);
        if (res.data.success) setApplications(res.data.applications);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, [filter]);

  const updateStatus = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}`, { status });
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
    } catch (err) {
      console.error('Status update error:', err);
    }
  };

  const getStatusBadge = (status) => ({
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    REVIEWING: 'bg-blue-50 text-blue-700 border-blue-200',
    ACCEPTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
    WITHDRAWN: 'bg-slate-50 text-slate-500 border-slate-200',
  }[status] || 'bg-slate-50 text-slate-500 border-slate-200');

  if (loading) {
    return <div className="flex h-96 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">All Applications</h1>
          <p className="text-sm text-slate-500 mt-1">Review and manage candidate applications, sorted by match score.</p>
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-slate-200 py-2 px-3 text-sm text-slate-700 bg-white focus:border-emerald-500 focus:outline-none">
          <option value="">All</option>
          <option value="PENDING">Pending</option>
          <option value="REVIEWING">Reviewing</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-300 mb-3" />
          <p className="text-sm text-slate-400">No applications to display.</p>
        </div>
      ) : (
        <div className="rounded-2xl bg-white shadow-sm border border-slate-100 overflow-hidden overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase">Candidate</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase">Programme</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase">Internship</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase">Match</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase">Status</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase">Skills</th>
                <th className="px-5 py-3 text-right text-xs font-bold text-slate-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {applications.map(app => (
                <tr key={app.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-5 py-4">
                    <div className="font-semibold text-slate-800">{app.student?.firstName} {app.student?.lastName}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">GPA: {app.student?.gpa?.toFixed(2) || 'N/A'}</div>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-500">{app.student?.programme || '—'}</td>
                  <td className="px-5 py-4 text-xs text-slate-600 font-medium">{app.internship?.title}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center gap-1 border rounded-full px-2.5 py-1 text-xs font-semibold ${
                      app.matchScore >= 75 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      app.matchScore >= 50 ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      'bg-slate-50 text-slate-500 border-slate-200'
                    }`}>
                      <Award className="h-3 w-3" /> {(app.matchScore || 0).toFixed(0)}%
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`border rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadge(app.status)}`}>{app.status}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1 max-w-[160px]">
                      {app.student?.skills?.slice(0, 4).map(s => (
                        <span key={s.skill?.id || s.skillId} className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500 capitalize">
                          {s.skill?.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {(app.status === 'PENDING' || app.status === 'REVIEWING') && (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => updateStatus(app.id, 'ACCEPTED')}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" /> Accept
                        </button>
                        <button onClick={() => updateStatus(app.id, 'REJECTED')}
                          className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition flex items-center gap-1">
                          <XCircle className="h-3 w-3" /> Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RecruiterApplications;
