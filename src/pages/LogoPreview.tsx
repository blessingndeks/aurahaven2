import React from 'react';
import { Logo } from '../components/Logo';
import { Download, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function LogoPreview() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
      <Link to="/" className="fixed top-8 left-8 flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
        <ArrowLeft className="w-5 h-4" />
        Back to App
      </Link>
      
      <div className="max-w-xl w-full space-y-12">
        <div className="space-y-4">
          <h1 className="text-4xl font-black text-white">Your Official Logo</h1>
          <p className="text-gray-500">Take a screenshot of the version below to use for Clerk or other branding.</p>
        </div>

        {/* Big Version */}
        <div className="p-20 bg-slate-900/50 rounded-[40px] border border-white/5 flex flex-col items-center gap-8">
          <Logo size={120} showText={false} />
          <div className="space-y-2">
            <h2 className="text-4xl font-black text-white tracking-tighter uppercase">
              Aura<span className="text-blue-500">Haven</span>
            </h2>
          </div>
        </div>

        {/* Small version */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-8 bg-white rounded-3xl flex items-center justify-center">
            <Logo size={60} showText={false} className="invert brightness-0" />
          </div>
          <div className="p-8 bg-blue-600 rounded-3xl flex items-center justify-center">
            <Logo size={60} showText={false} />
          </div>
        </div>

        <div className="bg-blue-500/10 border border-blue-500/20 p-6 rounded-2xl text-blue-400 text-sm">
          <strong>Tip:</strong> If you are on Windows, press <code>Win + Shift + S</code> to take a clean screenshot of the logo above.
        </div>
      </div>
    </div>
  );
}
