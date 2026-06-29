import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { ClipboardList, Award, Clock, CheckCircle, XCircle, Eye } from 'lucide-react';

const StudentApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const params = filter ? `?status=${filter}` : '';
        const res = await api.get(`/applications${params}`);
        if (res.data.success) setApplications(res.data.applications);
      } catch (err) {
        console.error('Error fetching applications:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, [filter]);

  const getStatusStyle = (status) => {
    const map = {
      PENDING: { bg: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock },
      REVIEWING: { bg: 'bg-blue-50 text-blue-700 border-blue-200', icon: Eye },
      ACCEPTED: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle },
      REJECTED: { bg: 'bg-rose-50 text-rose-700 border-rose-200', icon: XCircle },
      WITHDRAWN: { bg: 'bg-slate-50 text-slate-500 border-slate-200', icon: XCircle },
    };
    return map[status] || map.PENDING;
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Applications</h1>
          <p className="text-sm text-slate-500 mt-1">Track the status of your internship applications.</p>
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-slate-200 py-2 px-3 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none bg-white">
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="REVIEWING">Reviewing</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-slate-300 mb-3" />
          <p className="text-sm text-slate-400">No applications found. Start browsing internships!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map(app => {
            const statusInfo = getStatusStyle(app.status);
            const StatusIcon = statusInfo.icon;
            return (
              <div key={app.id} className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm hover:shadow-md transition">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1.5 flex-1">
                    <h3 className="font-bold text-slate-800">{app.internship?.title}</h3>
                    <p className="text-sm text-slate-500">{app.internship?.recruiter?.companyName}</p>
                    <div className="text-xs text-slate-400 mt-1">
                      Applied on {new Date(app.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                    {app.coverLetter && (
                      <p className="text-xs text-slate-400 mt-2 line-clamp-2 italic">"{app.coverLetter}"</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className={`flex items-center gap-1 border px-3 py-1.5 rounded-full text-xs font-semibold ${
                      app.matchScore >= 75 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      app.matchScore >= 50 ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      'bg-slate-50 text-slate-500 border-slate-200'
                    }`}>
                      <Award className="h-3.5 w-3.5" />
                      {(app.matchScore || 0).toFixed(0)}%
                    </div>
                    <span className={`flex items-center gap-1.5 border rounded-full px-3 py-1.5 text-xs font-semibold ${statusInfo.bg}`}>
                      <StatusIcon className="h-3.5 w-3.5" />
                      {app.status}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudentApplications;
