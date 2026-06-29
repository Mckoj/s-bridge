import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { ShieldCheck, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Auto-fill token if present in URL search parameters
  useEffect(() => {
    const tokenParam = searchParams.get('token');
    if (tokenParam) {
      setToken(tokenParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!token) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await api.post('/auth/verify-email', { token });
      if (res.data.success) {
        setSuccess(res.data.message || 'Email verified successfully. You can now login.');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Email verification failed. The token may be invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-2xl bg-white p-8 shadow-xl border border-slate-100">
        <div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 font-bold text-white shadow-lg text-lg">SB</div>
          <h2 className="mt-6 text-center text-2xl font-extrabold tracking-tight text-slate-800">Verify Your Account</h2>
          <p className="mt-2 text-center text-sm text-slate-500">Please enter the email verification token sent to you.</p>
        </div>

        {success && (
          <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800 border border-emerald-200">
            <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />{success}
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-rose-50 p-4 text-sm text-rose-800 border border-rose-200">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />{error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Verification Token</label>
            <div className="relative mt-1">
              <ShieldCheck className="absolute left-3 top-3.5 h-5 w-5 text-slate-400 pointer-events-none" />
              <input 
                type="text" 
                required 
                value={token} 
                onChange={(e) => setToken(e.target.value)}
                className="block w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="Enter token code here..." 
              />
            </div>
          </div>
          <button 
            type="submit" 
            disabled={loading || !token}
            className="w-full rounded-xl bg-emerald-600 py-3 px-4 text-sm font-semibold text-white shadow-md hover:bg-emerald-700 disabled:opacity-50 transition"
          >
            {loading ? <div className="mx-auto h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : 'Verify Account'}
          </button>
        </form>

        <div className="text-center">
          <Link to="/login" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-700">
            Back to Login <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
