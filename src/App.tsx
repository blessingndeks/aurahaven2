/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { ClerkProvider, SignedIn, SignedOut, useUser, useAuth } from '@clerk/clerk-react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from './lib/firebase';
import { Shield } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { RoleSelection } from './components/RoleSelection';
import { Home } from './pages/Home';
import { LogoPreview } from './pages/LogoPreview';
import { SearchResults } from './pages/SearchResults';
import { PropertyDetails } from './pages/PropertyDetails';
import { Login } from './pages/Login';
import { SignUp } from './pages/SignUp';
import { ForgotPassword } from './pages/ForgotPassword';
import { Checkout } from './pages/Checkout';
import { TenantDashboard } from './pages/TenantDashboard';
import { LandlordDashboard } from './pages/LandlordDashboard';
import { AddProperty } from './pages/AddProperty';
import { EditProfile } from './pages/EditProfile';
import type { UserProfile } from './types';

const PUBLISHABLE_KEY = (import.meta as any).env.VITE_CLERK_PUBLISHABLE_KEY || (process as any).env.VITE_CLERK_PUBLISHABLE_KEY;

function ConfigurationError() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-slate-900 border border-red-500/20 p-8 rounded-[32px] space-y-4">
        <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto">
          <Shield className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-2xl font-black">Missing Configuration</h1>
        <p className="text-gray-400 text-sm">
          Please add your <code className="bg-white/5 px-2 py-1 rounded">VITE_CLERK_PUBLISHABLE_KEY</code> to the environment variables in the Settings menu.
        </p>
      </div>
    </div>
  );
}

function AppContent() {
  const { user: clerkUser, isLoaded: clerkLoaded } = useUser();
  const { signOut: clerkSignOut } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showRoleSelection, setShowRoleSelection] = useState(false);

  useEffect(() => {
    if (!clerkLoaded) return;

    if (!clerkUser) {
      setProfile(null);
      setShowRoleSelection(false);
      return;
    }

    const profileRef = doc(db, 'user_profiles', clerkUser.id);
    const unsubscribe = onSnapshot(profileRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        setProfile(data);
        setShowRoleSelection(false);
      } else {
        // Only show selection if we've explicitly loaded auth but find no profile
        setShowRoleSelection(true);
      }
    }, (error) => {
      console.error("Profile sync error:", error);
    });

    return () => unsubscribe();
  }, [clerkUser, clerkLoaded]);

  if (!clerkLoaded) return null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-50 font-sans selection:bg-blue-500/30">
      <Navbar user={clerkUser} profile={profile} onLogout={clerkSignOut} />
      {showRoleSelection && (
        <RoleSelection 
          clerkUser={clerkUser} 
          onComplete={(newProfile) => {
            setProfile(newProfile);
            setShowRoleSelection(false);
          }} 
        />
      )}
      <main className="flex-1 w-full">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/logo" element={<LogoPreview />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/property/:id" element={<PropertyDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/dashboard/tenant" element={<TenantDashboard />} />
          <Route path="/dashboard/landlord" element={<LandlordDashboard />} />
          <Route path="/dashboard/landlord/add" element={<AddProperty />} />
          <Route path="/profile/edit" element={<EditProfile />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  if (!PUBLISHABLE_KEY) {
    return <ConfigurationError />;
  }

  return (
    <ClerkProvider publishableKey={PUBLISHABLE_KEY} afterSignOutUrl="/">
      <Router>
        <AppContent />
      </Router>
    </ClerkProvider>
  );
}
