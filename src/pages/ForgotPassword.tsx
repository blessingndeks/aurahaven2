import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSignIn } from '@clerk/clerk-react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Mail, 
  Lock, 
  ArrowRight, 
  Loader2, 
  AlertCircle,
  KeyRound,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';

export function ForgotPassword() {
  const { isLoaded, signIn, setActive } = useSignIn();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [successfulCreation, setSuccessfulCreation] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Send the password reset code to the user's email
  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoaded) return;
    setLoading(true);
    setError('');

    try {
      await signIn.create({
        strategy: "reset_password_email_code",
        identifier: email,
      });
      setSuccessfulCreation(true);
    } catch (err: any) {
      console.error(err);
      setError(err.errors?.[0]?.message || 'Something went wrong. Please check your email.');
    } finally {
      setLoading(false);
    }
  }

  // Reset the password with the code the user provided
  async function reset(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoaded) return;
    setLoading(true);
    setError('');

    try {
      const result = await signIn.attemptFirstFactor({
        strategy: "reset_password_email_code",
        code,
        password,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        setComplete(true);
        setTimeout(() => navigate('/'), 2000);
      } else {
        console.error(result);
        setError('Verification failed. Please check the code.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.errors?.[0]?.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  }

  if (complete) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md text-center space-y-6"
        >
          <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center mx-auto border border-emerald-500/20">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
          <h1 className="text-3xl font-black text-white">Password Reset!</h1>
          <p className="text-slate-400">Your password has been updated successfully. Redirecting you to home...</p>
        </motion.div>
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
        <Link to="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-white transition-colors mb-8 font-bold text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Sign In
        </Link>

        {/* Header */}
        <div className="flex flex-col items-center gap-4 mb-10 text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-600/20 border border-white/10">
            <KeyRound className="text-white w-9 h-9" />
          </div>
          <h1 className="text-4xl font-bold flex items-center gap-1 tracking-tight">
            <span className="text-white">Reset</span>
            <span className="text-blue-500">Password</span>
          </h1>
          <p className="text-slate-400 font-medium tracking-tight">
            {!successfulCreation ? "Enter your email to receive a reset code." : "Enter the code sent to your email."}
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#0f172a]/80 backdrop-blur-3xl border border-white/5 rounded-[40px] p-8 md:p-10 shadow-2xl space-y-8">
          <AnimatePresence mode="wait">
            {!successfulCreation ? (
              <motion.form 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={create} 
                className="space-y-6"
              >
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-medium flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    {error}
                  </div>
                )}

                <div className="space-y-2.5">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Email address</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                    <input 
                      required
                      type="email"
                      placeholder="you@example.com"
                      className="w-full bg-[#020617] border border-white/5 rounded-2xl p-4 pl-12 text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <button 
                  disabled={loading}
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white p-5 rounded-[22px] font-black text-lg flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98] disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                    <>
                      Send Reset Code <ArrowRight className="w-6 h-6" />
                    </>
                  )}
                </button>
              </motion.form>
            ) : (
              <motion.form 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={reset} 
                className="space-y-6"
              >
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-medium flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    {error}
                  </div>
                )}

                <div className="space-y-2.5">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Reset Code</label>
                  <div className="relative group">
                    <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                    <input 
                      required
                      type="text"
                      placeholder="Enter 6-digit code"
                      className="w-full bg-[#020617] border border-white/5 rounded-2xl p-4 pl-12 text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2.5">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">New Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                    <input 
                      required
                      type="password"
                      placeholder="••••••••"
                      className="w-full bg-[#020617] border border-white/5 rounded-2xl p-4 pl-12 text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <button 
                  disabled={loading}
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white p-5 rounded-[22px] font-black text-lg flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98] disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                    <>
                      Update Password <ArrowRight className="w-6 h-6" />
                    </>
                  )}
                </button>

                <button 
                  type="button" 
                  onClick={() => setSuccessfulCreation(false)}
                  className="w-full text-slate-500 hover:text-white transition-colors text-xs font-bold"
                >
                  Didn't get a code? Try again
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
