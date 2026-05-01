import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSignUp, useClerk } from '@clerk/clerk-react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Building, 
  User, 
  Phone, 
  Mail, 
  Lock, 
  ArrowRight, 
  CheckCircle2, 
  Loader2, 
  Eye, 
  EyeOff,
  AlertCircle
} from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export function SignUp() {
  const { isLoaded, signUp, setActive } = useSignUp();
  const { loaded: clerkLoaded } = useClerk();
  const navigate = useNavigate();

  const [role, setRole] = useState<'tenant' | 'landlord'>('tenant');
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    emailAddress: '',
    password: '',
    confirmPassword: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [code, setCode] = useState('');

  const tenantFeatures = [
    'Save favourite properties',
    'Get personalised recommendations',
    'Contact landlords directly',
    'Track recently viewed homes'
  ];

  const landlordFeatures = [
    'List multiple properties',
    'Manage tenant inquiries',
    'Premium visibility options',
    'Detailed space analytics'
  ];

  const features = role === 'tenant' ? tenantFeatures : landlordFeatures;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await signUp.create({
        emailAddress: formData.emailAddress,
        password: formData.password,
        firstName: formData.fullName.split(' ')[0],
        lastName: formData.fullName.split(' ').slice(1).join(' '),
      });

      // Prepare email verification
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setVerifying(true);
    } catch (err: any) {
      console.error(JSON.stringify(err, null, 2));
      setError(err.errors?.[0]?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;
    setError('');
    setLoading(true);

    try {
      // 1. Attempt verification
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (completeSignUp.status !== 'complete') {
        console.error('Sign up not complete:', JSON.stringify(completeSignUp, null, 2));
        setError('Verification successful but account setup is incomplete. Please contact support.');
        return;
      }

      // 2. Verification succeeded, now create the Firestore Profile
      // We do this BEFORE setActive to ensure the profile exists
      const userId = completeSignUp.createdUserId;
      if (!userId) {
        throw new Error('User ID missing from complete sign up');
      }

      try {
        await setDoc(doc(db, 'user_profiles', userId), {
          id: userId,
          email: formData.emailAddress,
          full_name: formData.fullName,
          phone: formData.phoneNumber,
          role: role,
          created_at: new Date().toISOString()
        });
      } catch (dbErr: any) {
        handleFirestoreError(dbErr, OperationType.WRITE, `user_profiles/${userId}`);
      }

      // 3. Finally, set the session active and navigate
      await setActive({ session: completeSignUp.createdSessionId });
      navigate(role === 'landlord' ? '/dashboard/landlord' : '/dashboard/tenant');

    } catch (err: any) {
      console.error('Verification Error:', JSON.stringify(err, null, 2));
      
      // Handle the "already verified" case gracefully
      if (err.errors?.[0]?.code === 'already_verified' || err.message?.includes('already verified')) {
        // If already verified, it means previous attempt actually succeeded but UI didn't advance
        // We can try to handle this if we have a session ID, but usually it's better to tell user to log in
        setError('This account is already verified. Please try signing in.');
        return;
      }

      setError(err.errors?.[0]?.message || 'Invalid verification code or something went wrong.');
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
        className="w-full max-w-[540px] relative z-10"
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
          <p className="text-slate-400 font-medium tracking-tight">
            {verifying ? "Enter the verification code sent to your email." : "Create your free account to get started."}
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#0f172a]/80 backdrop-blur-3xl border border-white/5 rounded-[40px] p-8 md:p-10 shadow-2xl space-y-8">
          
          <AnimatePresence mode="wait">
            {!verifying ? (
              <motion.div
                key="signup-form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-8"
              >
                {/* Role Switcher */}
                <div className="bg-[#020617] p-1.5 rounded-[22px] flex items-center gap-1 border border-white/5">
                  <button 
                    onClick={() => setRole('tenant')}
                    className={`flex-1 py-3.5 rounded-[18px] text-sm font-bold transition-all duration-300 ${
                      role === 'tenant' 
                        ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' 
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    I'm a Tenant / Buyer
                  </button>
                  <button 
                    onClick={() => setRole('landlord')}
                    className={`flex-1 py-3.5 rounded-[18px] text-sm font-bold transition-all duration-300 ${
                      role === 'landlord' 
                        ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' 
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    I'm a Landlord
                  </button>
                </div>

                {/* Features List */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  {features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2.5">
                      <div className="w-5 h-5 rounded-full bg-blue-600/10 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
                      </div>
                      <span className="text-[13px] font-medium text-slate-400 whitespace-nowrap">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Form */}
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

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Full Name */}
                    <div className="space-y-2.5">
                      <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Full Name</label>
                      <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                        <input 
                          required
                          type="text"
                          placeholder="Your full name"
                          className="w-full bg-[#020617] border border-white/5 rounded-2xl p-4 pl-12 text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
                          value={formData.fullName}
                          onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                        />
                      </div>
                    </div>
                    {/* Phone Number */}
                    <div className="space-y-2.5">
                      <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Phone Number</label>
                      <div className="relative group">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                        <input 
                          required
                          type="tel"
                          placeholder="+234 000 000 0000"
                          className="w-full bg-[#020617] border border-white/5 rounded-2xl p-4 pl-12 text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
                          value={formData.phoneNumber}
                          onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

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

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Password */}
                    <div className="space-y-2.5">
                      <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Password</label>
                      <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                        <input 
                          required
                          type={showPassword ? "text" : "password"}
                          placeholder="Min. 8 characters"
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
                    {/* Confirm Password */}
                    <div className="space-y-2.5">
                      <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Confirm Password</label>
                      <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                        <input 
                          required
                          type={showPassword ? "text" : "password"}
                          placeholder="Repeat password"
                          className="w-full bg-[#020617] border border-white/5 rounded-2xl p-4 pl-12 text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
                          value={formData.confirmPassword}
                          onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  <button 
                    disabled={loading}
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white p-5 rounded-[22px] font-black text-lg flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98] disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                      <>
                        Create Account <ArrowRight className="w-6 h-6" />
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="verify-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 bg-blue-600/10 rounded-3xl flex items-center justify-center mx-auto border border-blue-500/20">
                    <Mail className="w-10 h-10 text-blue-500" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-white">Verify Your Email</h3>
                    <p className="text-slate-500">We've sent a 6-digit code to <span className="text-white">{formData.emailAddress}</span></p>
                  </div>
                </div>

                <form onSubmit={handleVerify} className="space-y-8">
                  {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-medium flex items-center gap-3">
                      <AlertCircle className="w-5 h-5" />
                      {error}
                    </div>
                  )}

                  <div className="space-y-4 text-center">
                    <input 
                      required
                      type="text"
                      maxLength={6}
                      placeholder="000000"
                      className="w-full bg-[#020617] border border-white/5 rounded-3xl p-6 text-2xl font-black text-center tracking-[0.5em] text-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-800"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                    />
                    <p className="text-slate-500 text-sm">
                      Didn't receive the code? 
                      <button type="button" onClick={() => signUp.prepareEmailAddressVerification({ strategy: 'email_code' })} className="text-blue-500 hover:text-blue-400 font-bold ml-1 transition-colors">Resend</button>
                    </p>
                  </div>

                  <div className="flex gap-4">
                    <button 
                      type="button"
                      onClick={() => setVerifying(false)}
                      className="flex-1 bg-white/5 hover:bg-white/10 text-white p-5 rounded-[22px] font-bold text-lg transition-all"
                    >
                      Back
                    </button>
                    <button 
                      disabled={loading || code.length !== 6}
                      type="submit"
                      className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white p-5 rounded-[22px] font-black text-lg flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98] disabled:opacity-50"
                    >
                      {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                        <>
                          Verify Code <ArrowRight className="w-6 h-6" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-slate-500 font-medium tracking-tight">
            Already have an account? 
            <Link to="/login" className="text-blue-500 hover:text-blue-400 font-bold ml-1.5 transition-colors">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
