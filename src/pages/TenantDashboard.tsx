import { useState, useEffect } from 'react';
import { Clock, Heart, Sparkles, ChevronRight, MapPin, ExternalLink, User } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import type { UserProfile } from '../types';

export function TenantDashboard() {
  const { user: clerkUser } = useUser();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (!clerkUser) return;
    const unsubscribe = onSnapshot(doc(db, 'user_profiles', clerkUser.id), (docSnap) => {
      if (docSnap.exists()) {
        setProfile(docSnap.data() as UserProfile);
      }
    });
    return () => unsubscribe();
  }, [clerkUser]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center overflow-hidden border border-white/10">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User className="text-white w-6 h-6" />
              )}
            </div>
            <div>
              <h1 className="text-3xl font-black">Welcome back, {profile?.full_name?.split(' ')[0] || 'Member'}</h1>
              <p className="text-gray-500 font-medium">Tenant Profile · {profile?.role || 'User'}</p>
              <Link 
                to="/profile/edit"
                className="inline-block mt-2 text-[10px] font-black uppercase tracking-widest text-blue-500 hover:text-blue-400 transition-colors"
              >
                Configure Profile
              </Link>
            </div>
          </div>
        </div>
        
        <div className="flex gap-4">
          <div className="text-center px-6 md:px-8 py-4 bg-white/5 rounded-2xl border border-white/10">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Saved</p>
            <p className="text-2xl font-black">0</p>
          </div>
          <div className="text-center px-6 md:px-8 py-4 bg-white/5 rounded-2xl border border-white/10">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Inquiries</p>
            <p className="text-2xl font-black text-blue-500">0</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Main Feed */}
        <div className="lg:col-span-8 space-y-12">
          {/* Saved Section */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" />
                Sanctuaries for Later
              </h2>
              <Link to="/search" className="text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-white transition-colors">Find More</Link>
            </div>

            <div className="bg-slate-900/50 border border-white/5 rounded-[32px] p-12 text-center space-y-4">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-2">
                <Heart className="w-6 h-6 text-gray-700" />
              </div>
              <p className="text-gray-500 font-medium italic">Your saved listings will appear here.</p>
              <Link to="/search" className="inline-block text-blue-400 font-bold text-sm tracking-tight hover:underline">Start Exploring</Link>
            </div>
          </section>

          {/* Recommendations Section */}
          <section className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-500" />
              Aura Pulse Recommendations
            </h2>
            <div className="p-12 rounded-[40px] bg-gradient-to-br from-blue-600/10 via-indigo-600/5 to-transparent border border-blue-500/10 text-center space-y-4">
              <p className="text-gray-400 font-medium max-w-sm mx-auto">We're fine-tuning your lifestyle profile to match your perfect vibe.</p>
              <button className="bg-white text-black px-8 py-3 rounded-xl font-bold text-sm tracking-tight hover:bg-blue-50 transition-colors">Boost Profile</button>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          <section className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-gray-500" />
              Recent Activity
            </h2>
            <div className="space-y-4">
              <p className="text-xs text-gray-600 font-medium italic">No recent activity detected.</p>
            </div>
          </section>

          <section className="p-8 rounded-[32px] bg-white/5 border border-white/10 space-y-4">
            <h3 className="font-bold">Trust Score</h3>
            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full w-1/3 bg-blue-500"></div>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed font-medium">
              Landlords prioritize verified tenants. Increase your trust score to 100% to secure viewings faster.
            </p>
            <button className="w-full text-[10px] font-black uppercase tracking-widest p-4 border border-white/10 rounded-xl hover:bg-white/5 transition-colors">
              Begin Verification
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
