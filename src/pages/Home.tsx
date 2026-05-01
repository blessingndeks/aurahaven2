import { useState, useEffect } from 'react';
import { Hero } from '../components/Hero';
import { PropertyCard } from '../components/PropertyCard';
import { motion } from 'motion/react';
import { Home as HouseIcon, Building, Key, Sparkles, ArrowRight, ShieldCheck, Zap, Heart, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { propertyService } from '../lib/propertyService';
import type { Property } from '../types';

const categories = [
  { name: 'Residential', value: 'rent', icon: HouseIcon, count: '1,240+', color: 'text-blue-400' },
  { name: 'Shortlets', value: 'shortlet', icon: Sparkles, count: '450+', color: 'text-purple-400' },
  { name: 'Commercial', value: 'commercial', icon: Building, count: '890+', color: 'text-indigo-400' },
  { name: 'Serviced', value: 'serviced', icon: Key, count: '320+', color: 'text-emerald-400' },
];

export function Home() {
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const data = await propertyService.getAllProperties();
        setFeaturedProperties(data?.slice(0, 3) || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="relative">
      <Hero />
{/* ... */}

      {/* Trust Badges */}
      <section className="max-w-7xl mx-auto px-6 py-12 md:py-16 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          <div className="bg-slate-900 border border-white/5 p-8 rounded-2xl flex flex-col sm:flex-row items-start gap-6">
            <div className="p-4 bg-blue-600/10 rounded-xl flex-shrink-0">
              <ShieldCheck className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold mb-1 text-white">Verified Agents</h3>
              <p className="text-slate-500 text-xs leading-relaxed font-medium">Every property listed on AuraHaven is vetted by our local trust team.</p>
            </div>
          </div>
          <div className="bg-slate-900 border border-white/5 p-8 rounded-2xl flex flex-col sm:flex-row items-start gap-6">
            <div className="p-4 bg-emerald-600/10 rounded-xl flex-shrink-0">
              <Zap className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold mb-1 text-white">Instant Alerts</h3>
              <p className="text-slate-500 text-xs leading-relaxed font-medium">Be the first to know when a property matching your profile hits the market.</p>
            </div>
          </div>
          <div className="bg-slate-900 border border-white/5 p-8 rounded-2xl flex flex-col sm:flex-row items-start gap-6 sm:col-span-2 lg:col-span-1">
            <div className="p-4 bg-purple-600/10 rounded-xl flex-shrink-0">
              <Heart className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold mb-1 text-white">Lifestyle-First</h3>
              <p className="text-slate-500 text-xs leading-relaxed font-medium">We match you with spaces based on your vibe and proximity goals.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-black mb-4">Browse by Category</h2>
            <p className="text-gray-500 font-medium">Discover tailored spaces across different needs.</p>
          </div>
          <Link to="/search" className="flex items-center gap-2 text-blue-400 font-bold hover:gap-4 transition-all">
            See All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((cat, i) => (
            <Link 
              key={i} 
              to={`/search?category=${cat.value}`}
              className="group bg-slate-900 border border-white/5 p-8 rounded-2xl hover:border-white/10 transition-all text-center space-y-4"
            >
              <div className={`w-14 h-14 mx-auto bg-white/5 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${cat.color}`}>
                <cat.icon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-white uppercase text-[10px] tracking-widest">{cat.name}</h3>
                <p className="text-slate-600 text-xs font-bold">{cat.count} listings</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Listings */}
      <section className="bg-white/5 py-24 px-6 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-4xl font-black mb-4">Featured Spaces</h2>
              <p className="text-gray-500 font-medium tracking-tight">Our hand-picked premium listings in Uyo & beyond.</p>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
            </div>
          ) : featuredProperties.length === 0 ? (
            <div className="text-center py-20 bg-slate-950/50 rounded-3xl border border-white/5">
              <p className="text-gray-500 font-medium italic">New spaces are arriving soon. Check back shortly!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProperties.map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-5xl mx-auto px-6 py-24 md:py-32">
        <div className="relative rounded-[40px] overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-800 p-12 md:p-24 text-center">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[80px] -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/20 rounded-full blur-[80px] -ml-32 -mb-32"></div>
          
          <div className="relative z-10 space-y-8">
            <h2 className="text-4xl md:text-6xl font-black leading-tight">
              Ready to find your <br /> next sanctuary?
            </h2>
            <p className="text-blue-100 text-lg max-w-xl mx-auto font-medium">
              Join thousands of people in Akwa Ibom searching for spaces that truly feel like home.
            </p>
            <div className="flex flex-col md:flex-row items-center justify-center gap-4">
              <Link to="/signup" className="w-full md:w-auto bg-white text-black px-10 py-4 rounded-2xl font-bold hover:bg-blue-50 transition-all">
                Get Started Now
              </Link>
              <Link to="/search" className="w-full md:w-auto bg-black/20 backdrop-blur-md border border-white/20 text-white px-10 py-4 rounded-2xl font-bold hover:bg-black/30 transition-all">
                Browse Listings
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
