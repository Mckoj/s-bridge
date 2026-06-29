import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { User, Phone, BookOpen, GraduationCap, Briefcase, FileCode, CheckCircle, AlertCircle, Save } from 'lucide-react';

const StudentProfile = () => {
  const { user, refreshProfile } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [gpa, setGpa] = useState('');
  const [programme, setProgramme] = useState('');
  const [experience, setExperience] = useState('');
  const [cvUrl, setCvUrl] = useState('');
  const [skills, setSkills] = useState('');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && user.profile) {
      const p = user.profile;
      setFirstName(p.firstName || '');
      setLastName(p.lastName || '');
      setPhone(p.phone || '');
      setGpa(p.gpa ? p.gpa.toString() : '');
      setProgramme(p.programme || '');
      setExperience(p.experience || '');
      setCvUrl(p.cvUrl || '');
      
      if (p.skills && Array.isArray(p.skills)) {
        const skillList = p.skills.map(s => s.skill?.name || s.skillName).join(', ');
        setSkills(skillList);
      }
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError('');

    // Parse comma-separated skills into clean arrays
    const parsedSkills = skills
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    try {
      const response = await api.put(`/students/${user.profile.id}`, {
        firstName,
        lastName,
        phone,
        gpa: gpa ? parseFloat(gpa) : null,
        programme,
        experience,
        cvUrl,
        skills: parsedSkills
      });

      if (response.data.success) {
        setSuccess(true);
        await refreshProfile();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">My Student Profile</h1>
        <p className="text-sm text-slate-500 mt-1">
          Keep your details up-to-date to improve your internship matching accuracy.
        </p>
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800 border border-emerald-200">
          <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>Profile updated successfully!</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-rose-50 p-4 text-sm text-rose-800 border border-rose-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
        <form onSubmit={handleSubmit} className="space-y-6">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Personal Information</h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">First Name</label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Last Name</label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Phone Number</label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Phone className="h-4 w-4" />
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="+234..."
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Academic Placement Details</h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Degree Programme / Course</label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={programme}
                  onChange={(e) => setProgramme(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="Computer Science"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Cumulative GPA</label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <BookOpen className="h-4 w-4" />
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="0.00"
                  max="4.00"
                  value={gpa}
                  onChange={(e) => setGpa(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="3.50"
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Professional Credentials</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Skills (Comma Separated)</label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <FileCode className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="React, Node.js, Express, Python"
                />
              </div>
              <span className="text-xs text-slate-400 mt-1 block">Separate skills with commas. These are key triggers for our matching engine.</span>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Prior Experience</label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-12 top-3 text-slate-400">
                  <Briefcase className="h-4 w-4" />
                </div>
                <textarea
                  rows="4"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="Summarise any past work experience or personal coding projects..."
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Resume / CV Link</label>
              <input
                type="url"
                value={cvUrl}
                onChange={(e) => setCvUrl(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-200 py-3 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="https://drive.google.com/your-cv-link"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-emerald-700 flex items-center gap-2 transition disabled:opacity-50"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <Save className="h-4 w-4" /> Save Profile Details
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentProfile;
