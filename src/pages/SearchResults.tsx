import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PropertyCard } from '../components/PropertyCard';
import { Search, MapPin, SlidersHorizontal, ChevronDown, Sparkles, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { propertyService } from '../lib/propertyService';
import type { Property } from '../types';

export function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const currentCategory = searchParams.get('category') || 'All';
  const minPrice = Number(searchParams.get('minPrice')) || 0;
  const maxPrice = Number(searchParams.get('maxPrice')) || 10000000;
  const beds = Number(searchParams.get('beds')) || 0;
  const showFilters = searchParams.get('showFilters') === 'true';

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      try {
        const data = await propertyService.getAllProperties({ 
          category: currentCategory,
          minPrice,
          maxPrice,
          beds
        });
        setProperties(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [currentCategory, minPrice, maxPrice, beds]);

  const filteredProperties = properties.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = ['All', 'Rent', 'Shortlet', 'Sale', 'Serviced'];

  const updateParam = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (!value || value === '0' || (key === 'category' && value === 'All')) {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    setSearchParams(newParams);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-12">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold uppercase tracking-widest">
            <Sparkles className="w-3 h-3" />
            Discover Your Space
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-none">
            Spaces in <br />
            <span className="text-blue-500 underline decoration-blue-500/30 underline-offset-8">Akwa Ibom.</span>
          </h1>
        </div>

        <div className="flex-1 max-w-xl w-full">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-blue-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search by location, landmark or vibe..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 md:p-5 pl-12 focus:outline-none focus:border-blue-500 transition-all font-medium text-white placeholder:text-gray-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="space-y-6 mb-12 py-6 border-y border-white/5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => updateParam('category', cat)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                  currentCategory.toLowerCase() === cat.toLowerCase()
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <button 
            onClick={() => updateParam('showFilters', showFilters ? 'false' : 'true')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${
              showFilters ? 'bg-white text-black border-white' : 'bg-white/5 border-white/10 text-gray-400'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Advanced Filters
          </button>
        </div>

        {showFilters && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-6 rounded-3xl bg-white/5 border border-white/10"
          >
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Min Price (₦)</label>
              <input 
                type="number"
                value={minPrice || ''}
                onChange={(e) => updateParam('minPrice', e.target.value)}
                placeholder="Any"
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 text-sm focus:border-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Max Price (₦)</label>
              <input 
                type="number"
                value={maxPrice === 10000000 ? '' : maxPrice}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
                placeholder="Any"
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 text-sm focus:border-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Bedrooms</label>
              <select 
                value={beds}
                onChange={(e) => updateParam('beds', e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 text-sm focus:border-blue-500 outline-none"
              >
                <option value="0">Any</option>
                <option value="1">1+ BHK</option>
                <option value="2">2+ BHK</option>
                <option value="3">3+ BHK</option>
                <option value="4">4+ BHK</option>
              </select>
            </div>
            <div className="flex items-end">
              <button 
                onClick={() => setSearchParams({ category: 'All' })}
                className="w-full py-3 text-[10px] font-black uppercase tracking-widest text-blue-500 hover:text-blue-400 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
          <p className="text-gray-500 font-medium">Sourcing premium listings...</p>
        </div>
      ) : filteredProperties.length === 0 ? (
        <div className="text-center py-32 space-y-6">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto">
            <Search className="w-8 h-8 text-gray-600" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">No matches found</h2>
            <p className="text-gray-500 max-w-xs mx-auto">Try adjusting your filters or searching for a different location.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredProperties.map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      )}

      <div className="mt-20 p-12 rounded-[40px] border border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent text-center space-y-6">
        <h2 className="text-2xl font-bold">Haven't found your sanctuary?</h2>
        <p className="text-gray-500 max-w-lg mx-auto font-medium">Our AI-powered recommendation engine can help you find spaces that match your lifestyle profile.</p>
        <button className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-xl shadow-blue-600/20">
          Try Personalized Recommendations
        </button>
      </div>
    </div>
  );
}
