import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { FileText, Upload, CheckCircle, AlertCircle, Clock, XCircle } from 'lucide-react';

const StudentReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [internshipId, setInternshipId] = useState('');
  const [title, setTitle] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [acceptedApps, setAcceptedApps] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [repRes, appRes] = await Promise.all([
          api.get('/reports'),
          api.get('/applications?status=ACCEPTED'),
        ]);
        if (repRes.data.success) setReports(repRes.data.reports);
        if (appRes.data.success) setAcceptedApps(appRes.data.applications);
      } catch (err) {
        console.error('Error fetching reports:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!internshipId || !title || !fileUrl) {
      setMsg({ text: 'All fields are required.', type: 'error' });
      return;
    }
    setSubmitLoading(true);
    setMsg({ text: '', type: '' });
    try {
      const res = await api.post('/reports', { internshipId, title, fileUrl });
      if (res.data.success) {
        setReports(prev => [res.data.report, ...prev]);
        setMsg({ text: 'Report submitted successfully!', type: 'success' });
        setTitle(''); setFileUrl(''); setInternshipId('');
        setTimeout(() => { setShowForm(false); setMsg({ text: '', type: '' }); }, 1500);
      }
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to submit report.', type: 'error' });
    } finally {
      setSubmitLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      PENDING: { cls: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock },
      APPROVED: { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle },
      REJECTED: { cls: 'bg-rose-50 text-rose-700 border-rose-200', icon: XCircle },
    };
    return map[status] || map.PENDING;
  };

  if (loading) {
    return <div className="flex h-96 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Progress Reports</h1>
          <p className="text-sm text-slate-500 mt-1">Submit and track your internship progress reports.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-emerald-700 transition">
          <Upload className="h-4 w-4" /> Submit Report
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 space-y-4">
          <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wider">New Progress Report</h3>
          {msg.text && (
            <div className={`rounded-lg p-3 text-xs font-semibold border ${msg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'}`}>
              {msg.text}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Select Internship</label>
              <select value={internshipId} onChange={(e) => setInternshipId(e.target.value)} required
                className="mt-1 block w-full rounded-xl border border-slate-200 py-3 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none bg-white">
                <option value="">Choose an accepted internship...</option>
                {acceptedApps.map(app => (
                  <option key={app.internshipId} value={app.internshipId}>
                    {app.internship?.title} — {app.internship?.recruiter?.companyName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Report Title</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-200 py-3 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
                placeholder="Week 4 Progress Report" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Report File URL</label>
              <input type="url" required value={fileUrl} onChange={(e) => setFileUrl(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-200 py-3 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
                placeholder="https://drive.google.com/your-report-file" />
              <span className="text-xs text-slate-400 mt-1 block">Upload your report to Google Drive or Cloudinary and paste the link.</span>
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50">Cancel</button>
              <button type="submit" disabled={submitLoading}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50">
                {submitLoading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <><Upload className="h-3.5 w-3.5" /> Submit</>}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reports List */}
      {reports.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-300 mb-3" />
          <p className="text-sm text-slate-400">No reports submitted yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map(report => {
            const status = getStatusBadge(report.status);
            const StatusIcon = status.icon;
            return (
              <div key={report.id} className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-800">{report.title}</h3>
                  <p className="text-xs text-slate-400">{report.internship?.title} — {report.internship?.recruiter?.companyName}</p>
                  <p className="text-xs text-slate-400">Submitted {new Date(report.createdAt).toLocaleDateString()}</p>
                  {report.comment && <p className="text-xs text-slate-500 italic mt-1">Comment: {report.comment}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <a href={report.fileUrl} target="_blank" rel="noopener noreferrer"
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 underline">View File</a>
                  <span className={`flex items-center gap-1 border rounded-full px-3 py-1.5 text-xs font-semibold ${status.cls}`}>
                    <StatusIcon className="h-3.5 w-3.5" /> {report.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudentReports;
