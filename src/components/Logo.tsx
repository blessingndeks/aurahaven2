import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

export function Logo({ className = "", size = 32, showText = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-2 group ${className}`}>
      <div 
        style={{ width: size, height: size }}
        className="bg-blue-600 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg shadow-blue-600/20"
      >
        <House className="text-white" style={{ width: size * 0.6, height: size * 0.6 }} />
      </div>
      {showText && (
        <span className="text-xl font-bold tracking-tight text-white uppercase">
          Aura<span className="text-slate-400">Haven</span>
        </span>
      )}
    </div>
  );
}

import { House } from 'lucide-react';
