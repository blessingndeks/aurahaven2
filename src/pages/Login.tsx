import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useSignIn, useClerk } from '@clerk/clerk-react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Building, 
  Mail, 
  Lock, 
  ArrowRight, 
  Loader2, 
  Eye, 
  EyeOff,
  AlertCircle
} from 'lucide-react';

export function Login() {
  const { isLoaded, signIn, setActive } = useSignIn();
  const { loaded: clerkLoaded } = useClerk();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    emailAddress: '',
    password: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;
    setError('');
    setLoading(true);

    try {
      const result = await signIn.create({
        identifier: formData.emailAddress,
        password: formData.password,
      });

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        navigate('/');
      } else {
        console.error('Login status not complete:', JSON.stringify(result, null, 2));
        setError('Your account requires further verification. Please check your email or try signing up again.');
      }
    } catch (err: any) {
      console.error('Login error:', JSON.stringify(err, null, 2));
      const message = err.errors?.[0]?.message || '';
      
      if (message.toLowerCase().includes('not found') || message.toLowerCase().includes('no user')) {
        setError('No account found with this email. Please check the spelling or sign up for a new account.');
      } else {
        setError(message || 'Invalid email or password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!clerkLoaded || !isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-950 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[480px] relative z-10"
      >
        {/* Header */}
        <div className="flex flex-col items-center gap-4 mb-10 text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-600/20 border border-white/10">
            <Building className="text-white w-9 h-9" />
          </div>
          <h1 className="text-4xl font-bold flex items-center gap-1 tracking-tight">
            <span className="text-white">Aura</span>
            <span className="text-blue-500">Haven</span>
          </h1>
          <p className="text-slate-400 font-medium tracking-tight">Welcome back. Sign in to continue.</p>
        </div>

        {/* Card */}
        <div className="bg-[#0f172a]/80 backdrop-blur-3xl border border-white/5 rounded-[40px] p-8 md:p-10 shadow-2xl space-y-8">
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-medium flex items-center gap-3"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                {error}
              </motion.div>
            )}

            {/* Email address */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Email address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  required
                  type="email"
                  placeholder="you@example.com"
                  className="w-full bg-[#020617] border border-white/5 rounded-2xl p-4 pl-12 text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
                  value={formData.emailAddress}
                  onChange={(e) => setFormData({...formData, emailAddress: e.target.value})}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between ml-1">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Password</label>
                <Link to="/forgot-password" title="Reset your password" id="forgot-password-link" className="text-blue-500 hover:text-blue-400 text-[11px] font-bold transition-colors">Forgot password?</Link>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  required
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full bg-[#020617] border border-white/5 rounded-2xl p-4 pl-12 pr-12 text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button 
              disabled={loading}
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white p-5 rounded-[22px] font-black text-lg flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                <>
                  Sign In <ArrowRight className="w-6 h-6" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-slate-500 font-medium tracking-tight">
            Don't have an account? 
            <Link to="/signup" className="text-blue-500 hover:text-blue-400 font-bold ml-1.5 transition-colors">Create one</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
