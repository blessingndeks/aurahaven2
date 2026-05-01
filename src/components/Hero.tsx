import { motion } from 'motion/react';
import { Search, MapPin, Building2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Hero() {
  return (
    <section className="relative min-h-[70vh] md:min-h-[85vh] flex flex-col items-center justify-center overflow-hidden px-6 pt-24 pb-12">
      {/* Background with Ambient Glow */}
      <div className="absolute inset-0 bg-slate-950"></div>
      <div className="absolute top-1/4 left-1/4 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-blue-600/10 rounded-full blur-[100px] md:blur-[150px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[400px] md:w-[700px] h-[400px] md:h-[700px] bg-indigo-600/5 rounded-full blur-[120px] md:blur-[180px]"></div>

      <div className="relative z-10 max-w-6xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center space-y-8 md:space-y-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/5 bg-slate-900 shadow-2xl">
            <Sparkles className="w-3 h-3 text-blue-500" />
            <span className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] text-white">
              The Future of Real Estate in Akwa Ibom
            </span>
          </div>

          <h1 className="text-[14vw] sm:text-[12vw] md:text-[11vw] font-black tracking-[-0.04em] leading-[0.85] text-white uppercase break-words">
            Spaces that <br />
            match your <span className="text-blue-500">Aura.</span>
          </h1>

          <p className="text-lg md:text-2xl text-slate-400 max-w-3xl mx-auto font-medium leading-relaxed px-4 opacity-90">
            A smarter way to find homes, shortlets, and commercial spaces <br className="hidden md:block" /> across Akwa Ibom State. Premium tech meets local trust.
          </p>

          <div className="flex flex-col items-center gap-10 md:gap-16 pt-8 md:pt-20 w-full max-w-4xl justify-center relative z-20">
            <div className="w-full flex items-center bg-slate-900/60 border border-white/10 rounded-2xl md:rounded-3xl p-1.5 md:p-2 pl-4 md:pl-6 focus-within:border-blue-500/50 transition-all shadow-2xl backdrop-blur-xl">
              <Search className="w-5 h-5 md:w-6 md:h-6 text-slate-500 flex-shrink-0" />
              <input 
                type="text" 
                placeholder="Search location..."
                className="bg-transparent border-none outline-none px-2 md:px-4 py-3 md:py-4 text-white placeholder:text-slate-600 w-full font-bold text-sm md:text-lg"
              />
              <Link 
                to="/search" 
                className="bg-blue-600 hover:bg-blue-500 text-white px-5 md:px-10 py-3 md:py-4 rounded-xl md:rounded-2xl font-black text-xs md:text-base transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 flex-shrink-0"
              >
                Find <span className="hidden sm:inline">Now</span>
              </Link>
            </div>
            
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-12 text-slate-500 font-black uppercase tracking-widest text-[9px] md:text-xs">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-blue-500" />
                <span>31 LGAs</span>
              </div>
              <div className="flex items-center gap-3">
                <Building2 className="w-5 h-5 text-blue-500" />
                <span>5k+ Listings</span>
              </div>
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-500" />
                <span>Premium Quality</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
      
    </section>
  );
}
