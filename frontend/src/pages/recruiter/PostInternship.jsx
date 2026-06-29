import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Briefcase, MapPin, Clock, DollarSign, FileText, Tag, CheckCircle, AlertCircle, Save } from 'lucide-react';

const COMMON_SKILLS = [
  'React', 'Node.js', 'Python', 'JavaScript', 'TypeScript',
  'Java', 'C++', 'PostgreSQL', 'Docker', 'REST APIs',
  'AWS', 'Git', 'HTML5', 'CSS3', 'Express.js'
];

const PostInternship = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    internshipType: 'ON_SITE',
    salary: '',
    duration: '',
    targetProgrammes: '',
  });
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [customSkill, setCustomSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const toggleSkill = (skill) => {
    const lower = skill.toLowerCase();
    setSelectedSkills(prev =>
      prev.includes(lower) ? prev.filter(s => s !== lower) : [...prev, lower]
    );
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim().toLowerCase();
    if (trimmed && !selectedSkills.includes(trimmed)) {
      setSelectedSkills(prev => [...prev, trimmed]);
    }
    setCustomSkill('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.location || !form.duration) {
      setError('Please fill all required fields.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await api.post('/internships', {
        ...form,
        salary: form.salary ? parseFloat(form.salary) : null,
        skills: selectedSkills,
      });
      if (res.data.success) {
        setSuccess('Internship posted successfully!');
        setTimeout(() => navigate('/recruiter/dashboard'), 1500);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to post internship.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Post a New Internship</h1>
        <p className="text-sm text-slate-500 mt-1">Fill in the details below. Skills help our matching engine rank the best candidates.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-rose-50 p-4 text-sm text-rose-800 border border-rose-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />{error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800 border border-emerald-200">
          <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />{success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-8 shadow-sm border border-slate-100 space-y-6">
        {/* Basic Details */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Posting Details</h3>

          <div>
            <label className="block text-sm font-medium text-slate-700">Job Title *</label>
            <div className="relative mt-1">
              <Briefcase className="absolute left-3 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
              <input name="title" required value={form.title} onChange={handleChange}
                className="block w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="e.g. Frontend Developer Intern" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Description *</label>
            <div className="relative mt-1">
              <FileText className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
              <textarea name="description" required rows={5} value={form.description} onChange={handleChange}
                className="block w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="Describe the role, responsibilities, and what candidates will learn..." />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Location *</label>
              <div className="relative mt-1">
                <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                <input name="location" required value={form.location} onChange={handleChange}
                  className="block w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="Lagos, Nigeria" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Type *</label>
              <select name="internshipType" value={form.internshipType} onChange={handleChange}
                className="mt-1 block w-full rounded-xl border border-slate-200 py-3 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none bg-white">
                <option value="ON_SITE">On-Site</option>
                <option value="REMOTE">Remote</option>
                <option value="HYBRID">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Duration *</label>
              <div className="relative mt-1">
                <Clock className="absolute left-3 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                <input name="duration" required value={form.duration} onChange={handleChange}
                  className="block w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
                  placeholder="3 Months" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Salary / Stipend (₦)</label>
              <div className="relative mt-1">
                <DollarSign className="absolute left-3 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                <input type="number" name="salary" value={form.salary} onChange={handleChange}
                  className="block w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
                  placeholder="50000" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Target Programmes (Comma Separated)</label>
            <input name="targetProgrammes" value={form.targetProgrammes} onChange={handleChange}
              className="mt-1 block w-full rounded-xl border border-slate-200 py-3 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
              placeholder="Computer Science, Software Engineering, Information Technology" />
          </div>
        </div>

        <hr className="border-slate-100" />

        {/* Skills */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Tag className="h-4 w-4" /> Required Skills
          </h3>
          <p className="text-xs text-slate-400">Select skills for our matching engine to rank candidates automatically.</p>

          <div className="flex flex-wrap gap-2">
            {COMMON_SKILLS.map(skill => {
              const isSelected = selectedSkills.includes(skill.toLowerCase());
              return (
                <button key={skill} type="button" onClick={() => toggleSkill(skill)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-400 hover:text-emerald-600'
                  }`}>
                  {skill}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2 mt-2">
            <input value={customSkill} onChange={(e) => setCustomSkill(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomSkill())}
              className="flex-1 rounded-xl border border-slate-200 py-2 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
              placeholder="Add custom skill and press Enter..." />
            <button type="button" onClick={addCustomSkill}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">
              Add
            </button>
          </div>

          {selectedSkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {selectedSkills.map(s => (
                <span key={s} className="flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 capitalize">
                  {s}
                  <button type="button" onClick={() => toggleSkill(s)} className="text-emerald-500 hover:text-rose-500 ml-1">✕</button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-emerald-700 transition disabled:opacity-50">
            {loading
              ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              : <><Save className="h-4 w-4" /> Publish Internship</>
            }
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostInternship;
