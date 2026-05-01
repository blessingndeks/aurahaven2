import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Camera, Loader2, CheckCircle2, Shield, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useUser } from '@clerk/clerk-react';
import { db } from '../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { propertyService } from '../lib/propertyService';
import type { UserProfile } from '../types';
import imageCompression from 'browser-image-compression';
import { cn } from '../lib/utils';

export function EditProfile() {
  const { user: clerkUser } = useUser();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [success, setSuccess] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadState, setUploadState] = useState<'idle' | 'compressing' | 'uploading'>('idle');
  
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    location: '',
    bio: '',
    avatar_url: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!clerkUser) return;
      try {
        const docSnap = await getDoc(doc(db, 'user_profiles', clerkUser.id));
        if (docSnap.exists()) {
          const data = docSnap.data() as UserProfile;
          setProfile(data);
          setFormData({
            full_name: data.full_name || '',
            phone: data.phone || '',
            location: data.location || '',
            bio: data.bio || '',
            avatar_url: data.avatar_url || ''
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [clerkUser]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && clerkUser) {
      const file = e.target.files[0];
      setUpdating(true);
      setUploadProgress(0);
      try {
        // Compress avatar before upload
        setUploadState('compressing');
        const options = {
          maxSizeMB: 0.1, // Even smaller for avatars
          maxWidthOrHeight: 400,
          useWebWorker: false, // Disable for more stability in iframe
          onProgress: (p) => setUploadProgress(p * 0.2) // First 20% for compression
        };
        const compressedFile = await imageCompression(file, options);
        
        console.log("Compression complete, starting upload...");
        setUploadState('uploading');
        
        // Parallel sync: Upload to Firebase AND update Clerk
        const uploadPromise = propertyService.uploadImage(compressedFile, 'avatars', (p) => {
          setUploadProgress(20 + (p * 0.6)); // Middle 60% for upload
        });

        const clerkSyncPromise = clerkUser.setProfileImage({
          file: new File([compressedFile], "avatar.jpg", { type: compressedFile.type })
        }).catch(err => console.error("Clerk avatar sync failed:", err));

        const [url] = await Promise.all([uploadPromise, clerkSyncPromise]);
        
        setFormData(prev => ({ ...prev, avatar_url: url }));
        setUploadProgress(100);
        setUploadState('idle');
        
        // Also update Firestore profile immediately
        await updateDoc(doc(db, 'user_profiles', clerkUser.id), {
          avatar_url: url,
          updated_at: new Date().toISOString()
        });

        setTimeout(() => {
          setUploadProgress(0);
        }, 1000);
      } catch (err) {
        console.error("Avatar upload process failed:", err);
        alert('Storage upload failed. Please try a different image or check your connection.');
        setUploadState('idle');
      } finally {
        setUpdating(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clerkUser) return;

    setUpdating(true);
    try {
      // Update Clerk profile
      const nameParts = formData.full_name.split(' ');
      await clerkUser.update({
        firstName: nameParts[0],
        lastName: nameParts.slice(1).join(' ') || undefined
      });

      // Update Firestore profile
      await updateDoc(doc(db, 'user_profiles', clerkUser.id), {
        ...formData,
        updated_at: new Date().toISOString()
      });

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert('Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="mb-12 space-y-4">
        <h1 className="text-4xl font-black">Identity Settings</h1>
        <p className="text-gray-500 font-medium">Manage your personal information and how others see you.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-4 space-y-6">
          <div className="bg-slate-900 border border-white/5 rounded-3xl p-8 text-center space-y-6">
            <div className="relative w-32 h-32 mx-auto">
              <div className="w-full h-full rounded-2xl overflow-hidden ring-4 ring-white/5 relative group">
                <img 
                  src={formData.avatar_url || clerkUser?.imageUrl} 
                  className={cn(
                    "w-full h-full object-cover transition-all duration-500",
                    updating ? "scale-110 blur-sm brightness-50" : "group-hover:scale-105"
                  )}
                  alt="Avatar"
                />
                
                {updating && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-500 mb-2" />
                    <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${uploadProgress}%` }}
                        className="h-full bg-blue-500"
                      />
                    </div>
                    <span className="text-[8px] font-black uppercase tracking-tighter text-white mt-1">
                      {uploadState === 'compressing' ? 'Optimizing' : 'Syncing'}
                    </span>
                  </div>
                )}
              </div>
              
              <input 
                type="file"
                id="avatar-upload"
                className="hidden"
                accept="image/*"
                onChange={handleAvatarChange}
              />
              <button 
                type="button"
                onClick={() => document.getElementById('avatar-upload')?.click()}
                disabled={updating}
                className="absolute -bottom-2 -right-2 p-3 bg-blue-600 rounded-xl text-white shadow-lg hover:bg-blue-500 transition-all disabled:opacity-50 z-20 group"
              >
                <Camera className="w-4 h-4" />
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-[8px] font-bold uppercase tracking-widest px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                  Change Photo
                </div>
              </button>
            </div>
            <div>
              <h3 className="font-bold text-lg">{formData.full_name || 'Your Name'}</h3>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">{profile?.role}</p>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-blue-500/5 border border-blue-500/10 flex items-start gap-4">
            <Shield className="w-5 h-5 text-blue-500 mt-1" />
            <div className="space-y-1">
              <p className="font-bold text-sm">Secured Data</p>
              <p className="text-[10px] text-gray-500 leading-relaxed font-medium">
                Your sensitive profile details are encrypted and only visible to verified agents during inquiries.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="md:col-span-8 bg-slate-900 border border-white/5 rounded-[32px] p-8 md:p-12 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Full Legal Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Contact Phone</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Email (Immutable)</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-800" />
                <input 
                  type="email"
                  disabled
                  value={clerkUser?.primaryEmailAddress?.emailAddress || ''}
                  className="w-full bg-slate-950 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-sm text-gray-700 cursor-not-allowed outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Current Base Location</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Professional Bio / Requirements</label>
            <textarea 
              rows={4}
              value={formData.bio}
              onChange={(e) => setFormData({...formData, bio: e.target.value})}
              className="w-full bg-slate-950 border border-white/10 rounded-2xl p-4 text-sm focus:border-blue-500 outline-none transition-all resize-none"
              placeholder="Tell us a bit about your real estate goals..."
            />
          </div>

          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center gap-2">
              {success && (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 text-emerald-400 text-xs font-bold"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Saved Changes
                </motion.div>
              )}
            </div>
            <button 
              disabled={updating}
              className="bg-blue-600 hover:bg-blue-500 text-white px-10 py-4 rounded-2xl font-black tracking-tight transition-all shadow-xl shadow-blue-600/20 disabled:opacity-50 flex items-center gap-2"
            >
              {updating && <Loader2 className="w-5 h-5 animate-spin" />}
              Synchronize Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
