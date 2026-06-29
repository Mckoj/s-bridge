import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Search, MapPin, Clock, Award, Send, Filter, Briefcase, X } from 'lucide-react';

const StudentInternships = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [applyingJob, setApplyingJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [applyMsg, setApplyMsg] = useState({ text: '', type: '' });

  const fetchInternships = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (locationFilter) params.append('location', locationFilter);
      if (typeFilter) params.append('type', typeFilter);

      const res = await api.get(`/internships?${params.toString()}`);
      if (res.data.success) setInternships(res.data.internships);
    } catch (err) {
      console.error('Error fetching internships:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInternships(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchInternships();
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    setApplyMsg({ text: '', type: '' });
    try {
      const res = await api.post('/applications', {
        internshipId: applyingJob.id,
        coverLetter,
      });
      if (res.data.success) {
        setApplyMsg({ text: 'Application submitted successfully!', type: 'success' });
        setInternships(prev => prev.filter(i => i.id !== applyingJob.id));
        setTimeout(() => { setApplyingJob(null); setCoverLetter(''); setApplyMsg({ text: '', type: '' }); }, 1500);
      }
    } catch (err) {
      setApplyMsg({ text: err.response?.data?.error || 'Failed to apply.', type: 'error' });
    } finally {
      setSubmitLoading(false);
    }
  };

  const getMatchColor = (score) => {
    if (score >= 75) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (score >= 50) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-slate-50 text-slate-500 border-slate-200';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Browse Internships</h1>
        <p className="text-sm text-slate-500 mt-1">Find positions matched to your skills and programme.</p>
      </div>

      {/* Search & Filters */}
      <form onSubmit={handleSearch} className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                className="block w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
                placeholder="Search by title or description..." />
            </div>
          </div>
          <div className="w-full md:w-48">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
              <input value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}
                className="block w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
                placeholder="City..." />
            </div>
          </div>
          <div className="w-full md:w-40">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Type</label>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
              className="block w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none bg-white">
              <option value="">All</option>
              <option value="ON_SITE">On-Site</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </div>
          <button type="submit"
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition flex items-center gap-2">
            <Filter className="h-4 w-4" /> Search
          </button>
        </div>
      </form>

      {/* Results */}
      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
        </div>
      ) : internships.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <Briefcase className="mx-auto h-10 w-10 text-slate-300 mb-3" />
          <p className="text-sm text-slate-400">No internships found matching your criteria.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {internships.map(job => (
            <div key={job.id} className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm hover:shadow-md transition">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-2 flex-1">
                  <h3 className="font-bold text-slate-800 text-lg">{job.title}</h3>
                  <p className="text-sm font-medium text-slate-500">{job.recruiter?.companyName}</p>
                  <p className="text-sm text-slate-400 line-clamp-2">{job.description}</p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-2">
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{job.duration}</span>
                    <span className="capitalize px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-semibold">{job.internshipType?.toLowerCase().replace('_', '-')}</span>
                    {job.salary && <span className="font-semibold text-slate-600">₦{job.salary.toLocaleString()}</span>}
                  </div>
                  {job.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {job.skills.map(s => (
                        <span key={s.skill?.id || s.skillId} className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 capitalize">
                          {s.skill?.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {job.matchScore !== undefined && (
                    <div className={`flex items-center gap-1 border px-3 py-1.5 rounded-full text-xs font-semibold ${getMatchColor(job.matchScore)}`}>
                      <Award className="h-3.5 w-3.5" />
                      {job.matchScore}% Match
                    </div>
                  )}
                  <button onClick={() => setApplyingJob(job)}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition flex items-center gap-1.5">
                    <Send className="h-3.5 w-3.5" /> Apply
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Application Modal */}
      {applyingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 border border-slate-100">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Apply for {applyingJob.title}</h3>
                <p className="text-sm text-slate-500">{applyingJob.recruiter?.companyName}</p>
              </div>
              <button onClick={() => { setApplyingJob(null); setApplyMsg({ text: '', type: '' }); }} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            {applyMsg.text && (
              <div className={`rounded-lg p-3 text-xs font-semibold border ${applyMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'}`}>
                {applyMsg.text}
              </div>
            )}
            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Cover Letter (Optional)</label>
                <textarea rows="6" value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="Tell the recruiter why you're a great fit..." />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setApplyingJob(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={submitLoading}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50">
                  {submitLoading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <><Send className="h-3.5 w-3.5" /> Submit</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentInternships;
