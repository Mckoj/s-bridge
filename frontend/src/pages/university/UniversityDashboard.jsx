import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Users, Building2, FileText, TrendingUp, BarChart2, CheckCircle, AlertCircle } from 'lucide-react';

const UniversityDashboard = () => {
  const [stats, setStats] = useState({ students: 0, recruiters: 0, reports: 0, placements: 0 });
  const [pendingReports, setPendingReports] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studRes, recRes, repRes] = await Promise.all([
          api.get('/students'),
          api.get('/recruiters'),
          api.get('/reports'),
        ]);

        if (studRes.data.success) {
          setStudents(studRes.data.students);
          setStats(prev => ({ ...prev, students: studRes.data.students.length }));
        }
        if (recRes.data.success) {
          setStats(prev => ({ ...prev, recruiters: recRes.data.recruiters.length }));
        }
        if (repRes.data.success) {
          const reports = repRes.data.reports;
          setPendingReports(reports.filter(r => r.status === 'PENDING'));
          setStats(prev => ({
            ...prev,
            reports: reports.length,
            placements: reports.filter(r => r.status === 'APPROVED').length
          }));
        }
      } catch (err) {
        console.error('University dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleReview = async (reportId, status, comment = '') => {
    try {
      await api.put(`/reports/${reportId}/status`, { status, comment });
      setPendingReports(prev => prev.filter(r => r.id !== reportId));
      setReviewMsg(`Report ${status.toLowerCase()} successfully.`);
      if (status === 'APPROVED') {
        setStats(prev => ({ ...prev, placements: prev.placements + 1 }));
      }
      setTimeout(() => setReviewMsg(''), 3000);
    } catch (err) {
      console.error('Review error:', err);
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
      <div>
        <h1 className="text-2xl font-bold text-slate-800">University Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Monitor student placements and progress reports.</p>
      </div>

      {reviewMsg && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800 border border-emerald-200">
          <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />{reviewMsg}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Registered Students', val: stats.students, icon: Users, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Partner Companies', val: stats.recruiters, icon: Building2, color: 'text-slate-600 bg-slate-100' },
          { label: 'Reports Submitted', val: stats.reports, icon: FileText, color: 'text-amber-600 bg-amber-50' },
          { label: 'Approved Placements', val: stats.placements, icon: TrendingUp, color: 'text-emerald-600 bg-emerald-50' },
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

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Pending Reports */}
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-emerald-600" /> Pending Report Reviews
          </h2>
          <div className="rounded-2xl bg-white shadow-sm border border-slate-100 divide-y divide-slate-100">
            {pendingReports.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-400">
                No reports awaiting review.
              </div>
            ) : (
              pendingReports.map(report => (
                <div key={report.id} className="p-5 space-y-3">
                  <div>
                    <h3 className="font-bold text-slate-800">{report.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {report.student?.firstName} {report.student?.lastName} — {report.internship?.title} @ {report.internship?.recruiter?.companyName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a href={report.fileUrl} target="_blank" rel="noopener noreferrer"
                      className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 underline">
                      View Report →
                    </a>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleReview(report.id, 'APPROVED')}
                      className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition">
                      <CheckCircle className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button onClick={() => handleReview(report.id, 'REJECTED', 'Does not meet requirements.')}
                      className="flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition">
                      <AlertCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Students List */}
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
            <Users className="h-5 w-5 text-emerald-600" /> Student Directory
          </h2>
          <div className="rounded-2xl bg-white shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Name</th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Programme</th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">GPA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {students.slice(0, 8).map(student => (
                  <tr key={student.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-5 py-3 font-medium text-slate-800">
                      {student.firstName} {student.lastName}
                    </td>
                    <td className="px-5 py-3 text-slate-500 text-xs">{student.programme || '—'}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                        {student.gpa ? student.gpa.toFixed(2) : 'N/A'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UniversityDashboard;
