import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { Briefcase, FileText, CheckCircle2, Hourglass, Compass, Award, Send } from 'lucide-react';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, pending: 0, accepted: 0, rejected: 0 });
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyingJob, setApplyingJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [applySuccess, setApplySuccess] = useState('');
  const [applyError, setApplyError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch student applications to calculate statistics
        const appRes = await api.get('/applications');
        if (appRes.data.success) {
          const apps = appRes.data.applications;
          setStats({
            total: apps.length,
            pending: apps.filter(a => a.status === 'PENDING' || a.status === 'REVIEWING').length,
            accepted: apps.filter(a => a.status === 'ACCEPTED').length,
            rejected: apps.filter(a => a.status === 'REJECTED').length
          });
        }

        // Fetch recommended internships (automatically sorted by matchScore)
        const jobRes = await api.get('/internships');
        if (jobRes.data.success) {
          setRecommendations(jobRes.data.internships.slice(0, 5)); // top 5 recommendations
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    setApplySuccess('');
    setApplyError('');

    try {
      const response = await api.post('/applications', {
        internshipId: applyingJob.id,
        coverLetter
      });

      if (response.data.success) {
        setApplySuccess('Your application has been submitted successfully!');
        setStats(prev => ({ ...prev, total: prev.total + 1, pending: prev.pending + 1 }));
        // Remove from recommendations to avoid double application
        setRecommendations(prev => prev.filter(r => r.id !== applyingJob.id));
        setTimeout(() => {
          setApplyingJob(null);
          setCoverLetter('');
          setApplySuccess('');
        }, 1500);
      }
    } catch (err) {
      setApplyError(err.response?.data?.error || 'Failed to submit application.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const getMatchScoreColor = (score) => {
    if (score >= 75) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (score >= 50) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Welcome back, {user?.profile?.firstName || 'Student'}!
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Here is what is happening with your internship placements.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Applications', val: stats.total, icon: Briefcase, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Pending Review', val: stats.pending, icon: Hourglass, color: 'text-amber-600 bg-amber-50' },
          { label: 'Placements Accepted', val: stats.accepted, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Unsuccessful', val: stats.rejected, icon: FileText, color: 'text-rose-600 bg-rose-50' }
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

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Recommended Jobs */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Compass className="h-5 w-5 text-emerald-600" />
              Recommended Internships
            </h2>
            <Link to="/student/internships" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700">
              View all
            </Link>
          </div>

          <div className="space-y-4">
            {recommendations.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-400">
                No personalized recommendations available. Try updating your profile skills!
              </div>
            ) : (
              recommendations.map((job) => (
                <div key={job.id} className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm hover:shadow-md transition flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-800 text-base">{job.title}</h3>
                    <p className="text-sm font-medium text-slate-500">{job.recruiter?.companyName}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-400 mt-2">
                      <span>{job.location}</span>
                      <span>•</span>
                      <span className="capitalize">{job.internshipType.toLowerCase()}</span>
                      <span>•</span>
                      <span>{job.duration}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
                    {/* Match Score Badge */}
                    <div className={`flex items-center gap-1 border px-3 py-1.5 rounded-full text-xs font-semibold ${getMatchScoreColor(job.matchScore)}`}>
                      <Award className="h-3.5 w-3.5" />
                      <span>{job.matchScore}% Match</span>
                    </div>

                    <button
                      onClick={() => setApplyingJob(job)}
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition"
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Profile Card & Tips */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-800">Your Placement Status</h2>
          <div className="rounded-xl bg-white p-6 border border-slate-100 shadow-sm space-y-4">
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-600 font-bold text-lg">
                {user?.profile?.firstName?.charAt(0) || 'S'}
              </div>
              <h3 className="mt-3 font-bold text-slate-800">
                {user?.profile?.firstName} {user?.profile?.lastName}
              </h3>
              <p className="text-xs text-slate-400 font-medium mt-1">{user?.profile?.programme || 'Not Specified'}</p>
              <div className="mt-2 inline-flex items-center rounded-full bg-slate-50 border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">
                GPA: {user?.profile?.gpa ? user.profile.gpa.toFixed(2) : 'N/A'}
              </div>
            </div>

            <hr className="border-slate-100" />

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">My Skills</h4>
              <div className="flex flex-wrap gap-1.5">
                {user?.profile?.skills?.length === 0 ? (
                  <span className="text-xs text-slate-400 italic">No skills listed yet</span>
                ) : (
                  user?.profile?.skills?.map((s) => (
                    <span key={s.skillId} className="rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600 capitalize">
                      {s.skill?.name || s.skillName}
                    </span>
                  ))
                )}
              </div>
            </div>

            <Link
              to="/student/profile"
              className="block w-full text-center rounded-lg border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              Update Profile Details
            </Link>
          </div>
        </div>
      </div>

      {/* Cover Letter Application Modal */}
      {applyingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 border border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Apply for {applyingJob.title}</h3>
              <p className="text-sm text-slate-500">{applyingJob.recruiter?.companyName}</p>
            </div>

            {applySuccess && (
              <div className="rounded-lg bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 border border-emerald-200">
                {applySuccess}
              </div>
            )}

            {applyError && (
              <div className="rounded-lg bg-rose-50 p-4 text-xs font-semibold text-rose-800 border border-rose-200">
                {applyError}
              </div>
            )}

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Cover Letter (Optional)
                </label>
                <textarea
                  rows="6"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="Introduce yourself and explain why you're a good fit..."
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setApplyingJob(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50"
                >
                  {submitLoading ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" /> Submit Application
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
