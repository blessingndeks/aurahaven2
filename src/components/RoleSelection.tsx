import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, Building, ArrowRight, Loader2 } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { UserProfile } from '../types';

interface RoleSelectionProps {
  clerkUser: any;
  onComplete: (profile: UserProfile) => void;
}

export function RoleSelection({ clerkUser, onComplete }: RoleSelectionProps) {
  const [role, setRole] = useState<'tenant' | 'landlord' | null>(null);
  const [loading, setLoading] = useState(false);

  const handleComplete = async () => {
    if (!role || !clerkUser) return;
    
    setLoading(true);
    try {
      const newProfile: UserProfile = {
        id: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress || '',
        full_name: clerkUser.fullName || clerkUser.username || 'Anonymous',
        role: role,
        created_at: new Date().toISOString()
      };
      
      await setDoc(doc(db, 'user_profiles', clerkUser.id), newProfile);
      onComplete(newProfile);
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, `user_profiles/${clerkUser.id}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl w-full bg-slate-900 border border-white/5 p-8 md:p-12 rounded-[40px] shadow-2xl space-y-8"
      >
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-black tracking-tight">Complete Your Profile</h1>
          <p className="text-gray-500 font-medium tracking-tight">How would you like to use AuraHaven?</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={() => setRole('tenant')}
            className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center text-center gap-4 ${
              role === 'tenant' ? 'bg-blue-500/10 border-blue-500' : 'bg-white/5 border-white/10 hover:bg-white/10'
            }`}
          >
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${role === 'tenant' ? 'bg-blue-500 text-white' : 'bg-white/5 text-gray-500'}`}>
              <User className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-bold text-lg">I'm a Tenant</h3>
              <p className="text-sm text-gray-500">I'm looking for spaces to rent.</p>
            </div>
          </button>

          <button 
            onClick={() => setRole('landlord')}
            className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center text-center gap-4 ${
              role === 'landlord' ? 'bg-indigo-500/10 border-indigo-500' : 'bg-white/5 border-white/10 hover:bg-white/10'
            }`}
          >
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${role === 'landlord' ? 'bg-indigo-500 text-white' : 'bg-white/5 text-gray-500'}`}>
              <Building className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-bold text-lg">I'm a Landlord</h3>
              <p className="text-sm text-gray-500">I want to list and manage spaces.</p>
            </div>
          </button>
        </div>

        <button 
          onClick={handleComplete}
          disabled={!role || loading}
          className="w-full bg-white text-black p-5 rounded-2xl font-black text-lg flex items-center justify-center gap-2 hover:bg-gray-200 transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
            <>
              Get Started <ArrowRight className="w-6 h-6" />
            </>
          )}
        </button>
      </motion.div>
    </div>
  );
}
