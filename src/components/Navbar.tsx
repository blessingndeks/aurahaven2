import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { House, Search, LayoutGrid, User, LogOut, Menu, X, ChevronDown, Settings, Plus } from 'lucide-react';
import { cn } from '../lib/utils';
import { Logo } from './Logo';

interface NavbarProps {
  user: any;
  profile: any;
  onLogout: () => void;
}

import { SignOutConfirmation } from './SignOutConfirmation';

export function Navbar({ user, profile, onLogout }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    setShowLogoutConfirm(true);
  };

  const confirmLogout = async () => {
    setShowLogoutConfirm(false);
    await onLogout();
  };

  const NavLinks = () => (
    <>
      <Link 
        to="/" 
        onClick={() => setIsOpen(false)}
        className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 text-sm font-medium"
      >
        <House className="w-4 h-4" />
        Home
      </Link>
      <Link 
        to="/search" 
        onClick={() => setIsOpen(false)}
        className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 text-sm font-medium"
      >
        <Search className="w-4 h-4" />
        Find Spaces
      </Link>
    </>
  );

  return (
    <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-white/5 px-6 py-3">
      <SignOutConfirmation 
        isOpen={showLogoutConfirm} 
        onClose={() => setShowLogoutConfirm(false)} 
        onConfirm={confirmLogout} 
      />
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/">
          <Logo size={32} />
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          <NavLinks />
          
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-3 pl-4 border-l border-white/10 group"
              >
                <div className="text-right">
                  <p className="text-sm font-bold text-white line-clamp-1">{profile?.full_name || user.username || 'User'}</p>
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">{profile?.role || 'Member'}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-blue-600/10 border border-blue-600/20 flex items-center justify-center overflow-hidden group-hover:border-blue-600/40 transition-all">
                  {user.imageUrl ? (
                    <img src={user.imageUrl} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-5 h-5 text-blue-500" />
                  )}
                </div>
                <ChevronDown className={cn("w-4 h-4 text-gray-500 transition-transform", isDropdownOpen && "rotate-180")} />
              </button>

              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-4 w-64 bg-slate-900 border border-white/10 p-2 rounded-2xl shadow-2xl backdrop-blur-xl z-50"
                  >
                    <div className="p-3 mb-2 border-b border-white/5">
                      <p className="text-xs font-black text-gray-500 uppercase tracking-widest px-2 mb-1">Quick Actions</p>
                    </div>
                    
                    <Link 
                      to={profile?.role === 'landlord' ? '/dashboard/landlord' : '/dashboard/tenant'}
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                    >
                      <LayoutGrid className="w-4 h-4 text-blue-500" />
                      Dashboard
                    </Link>

                    {profile?.role === 'landlord' && (
                      <Link 
                        to="/dashboard/landlord/add"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                      >
                        <Plus className="w-4 h-4 text-emerald-500" />
                        List Property
                      </Link>
                    )}

                    <Link 
                      to="/profile/edit"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                    >
                      <Settings className="w-4 h-4 text-gray-500" />
                      Account Settings
                    </Link>

                    <div className="h-px bg-white/5 my-2" />

                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-black text-red-400 hover:bg-red-500/10 transition-all"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link 
                to="/login" 
                className="text-sm font-black text-gray-400 hover:text-white transition-colors px-4 py-2"
              >
                Log In
              </Link>
              <Link 
                to="/signup" 
                className="bg-white text-black px-6 py-2.5 rounded-lg text-sm font-black hover:bg-slate-200 transition-all"
              >
                Join AuraHaven
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className="md:hidden w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white transition-colors bg-white/5 rounded-xl border border-white/10"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden"
          >
            <div className="pt-4 pb-6 space-y-4">
              <div className="flex flex-col gap-2">
                <NavLinks />
                {user ? (
                  <>
                    <div className="h-px bg-white/5 my-2" />
                    <Link 
                      to={profile?.role === 'landlord' ? '/dashboard/landlord' : '/dashboard/tenant'}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white"
                    >
                      <LayoutGrid className="w-4 h-4" />
                      Dashboard
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-black text-red-400"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="pt-4 border-t border-white/5 flex flex-col gap-3">
                    <Link 
                      to="/login" 
                      onClick={() => setIsOpen(false)} 
                      className="text-sm font-black text-gray-400 hover:text-white py-3 px-4"
                    >
                      Log In
                    </Link>
                    <Link 
                      to="/signup" 
                      onClick={() => setIsOpen(false)}
                      className="bg-white text-black px-4 py-4 rounded-2xl text-center text-sm font-black hover:bg-gray-200 transition-colors"
                    >
                      Join AuraHaven
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
