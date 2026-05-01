import { useState, useEffect } from 'react';
import { Building, Plus, Pencil, Trash2, Eye, MessageSquare, TrendingUp, MapPin, Loader2, ArrowUpDown, ChevronDown } from 'lucide-react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { propertyService } from '../lib/propertyService';
import type { Property, Inquiry } from '../types';

type SortKey = 'date' | 'price' | 'views' | 'leads';

export function LandlordDashboard() {
  const { user: clerkUser } = useUser();
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortKey>('date');

  useEffect(() => {
    const fetchData = async () => {
      if (!clerkUser) return;
      try {
        const [props, inqs] = await Promise.all([
          propertyService.getLandlordProperties(clerkUser.id),
          propertyService.getLandlordInquiries(clerkUser.id)
        ]);
        setProperties(props || []);
        setInquiries(inqs || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [clerkUser]);

  const sortedProperties = [...properties].sort((a, b) => {
    if (sortBy === 'date') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    if (sortBy === 'price') return b.price - a.price;
    if (sortBy === 'views') return (b.views || 0) - (a.views || 0);
    if (sortBy === 'leads') return (b.leads || 0) - (a.leads || 0);
    return 0;
  });

  const totalViews = properties.reduce((acc, p) => acc + (p.views || 0), 0);
  const totalLeads = properties.reduce((acc, p) => acc + (p.leads || 0), 0);
  const totalValue = properties.reduce((acc, p) => acc + p.price, 0);

  const handleDelete = async (id: string | undefined) => {
    if (!id || !window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await propertyService.deleteProperty(id);
      setProperties(properties.filter(p => p.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-xl font-bold overflow-hidden border border-white/10">
              {clerkUser?.imageUrl ? (
                <img src={clerkUser.imageUrl} alt="Business" className="w-full h-full object-cover" />
              ) : (
                clerkUser?.primaryEmailAddress?.emailAddress?.[0].toUpperCase() || 'A'
              )}
            </div>
            <div>
              <h1 className="text-3xl font-black">Management Portal</h1>
              <p className="text-gray-500 font-medium tracking-tight">Verified Business Account</p>
              <Link 
                to="/profile/edit"
                className="inline-block mt-2 text-[10px] font-black uppercase tracking-widest text-indigo-500 hover:text-indigo-400 transition-colors"
              >
                Configure Business Profile
              </Link>
            </div>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button 
            onClick={() => navigate('/dashboard/landlord/add')}
            className="w-full md:w-auto bg-white text-black px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-200 transition-all shadow-xl shadow-white/5"
          >
            <Plus className="w-5 h-5" />
            Add Property
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-16">
        <div className="bg-slate-900 border border-white/5 p-6 md:p-8 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <Eye className="w-5 h-5 text-blue-500" />
            <span className="text-[10px] font-black tracking-widest text-gray-500 uppercase">Lifetime</span>
          </div>
          <div>
            <p className="text-2xl md:text-3xl font-black tracking-tight">{totalViews}</p>
            <p className="text-xs md:text-sm font-medium text-gray-600">Views</p>
          </div>
          <div className="hidden sm:flex items-center gap-1 text-[10px] font-bold text-green-500">
            <TrendingUp className="w-3 h-3" />
            {(totalViews > 0) ? '100%' : '0%'}
          </div>
        </div>
        <div className="bg-slate-900 border border-white/5 p-6 md:p-8 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <MessageSquare className="w-5 h-5 text-indigo-500" />
            <span className="text-[10px] font-black tracking-widest text-gray-500 uppercase">Active</span>
          </div>
          <div>
            <p className="text-2xl md:text-3xl font-black tracking-tight">{totalLeads}</p>
            <p className="text-xs md:text-sm font-medium text-gray-600">Leads</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-white/5 p-6 md:p-8 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <Building className="w-5 h-5 text-emerald-500" />
            <span className="text-[10px] font-black tracking-widest text-gray-500 uppercase">Live</span>
          </div>
          <div>
            <p className="text-2xl md:text-3xl font-black tracking-tight">{properties.length}</p>
            <p className="text-xs md:text-sm font-medium text-gray-600">Listings</p>
          </div>
        </div>
        <div className="bg-gradient-to-br from-indigo-900/20 to-transparent border border-indigo-500/10 p-6 md:p-8 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <span className="w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center text-[10px] font-bold">₦</span>
            <span className="text-[10px] font-black tracking-widest text-indigo-400 uppercase">Value</span>
          </div>
          <div>
            <p className="text-xl md:text-3xl font-black tracking-tight text-indigo-400 truncate">₦{(totalValue / 1000000).toFixed(1)}M</p>
            <p className="text-xs md:text-sm font-medium text-indigo-900/60 transition-colors">Portfolio</p>
          </div>
        </div>
      </div>

      {/* Tables/Listings */}
      <section className="space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black flex items-center gap-2">
            <Building className="w-6 h-6 text-indigo-500" />
            Active Managed Spaces
          </h2>
          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-white/10 shadow-inner">
              {(['date', 'views', 'leads', 'price'] as SortKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setSortBy(key)}
                  className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                    sortBy === key 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 ring-1 ring-white/10' 
                      : 'text-gray-500 hover:text-white'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
            <div className="flex flex-col items-end">
              <div className="text-[10px] font-black uppercase tracking-widest text-blue-500 mb-1">Live Inventory</div>
              <div className="flex items-center gap-4">
                <div className="text-xs font-bold text-white bg-white/5 px-3 py-1 rounded-full border border-white/10">{properties.length} Active</div>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          </div>
        ) : properties.length === 0 ? (
          <div className="bg-slate-900 border border-white/5 rounded-[40px] p-12 text-center space-y-4">
            <p className="text-gray-500 font-medium italic">You haven't listed any properties yet.</p>
            <button 
              onClick={() => navigate('/dashboard/landlord/add')}
              className="text-blue-400 font-bold hover:underline"
            >
              Post your first listing
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 bg-slate-900 border border-white/5 rounded-[40px] overflow-hidden">
              <div className="grid grid-cols-1 divide-y divide-white/5">
                {sortedProperties.map((listing) => (
                  <div key={listing.id} className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-8 hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-center gap-6 flex-1">
                      <div className="w-24 h-16 rounded-2xl overflow-hidden border border-white/10 flex-shrink-0">
                        <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-1 truncate max-w-[200px] md:max-w-xs">{listing.title}</h3>
                        <p className="text-sm text-gray-500 font-medium flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {listing.location}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-8 md:gap-12 text-center overflow-x-auto pb-2 md:pb-0">
                      <div className="flex-shrink-0">
                        <div className="text-xl font-black">₦{listing.price.toLocaleString()}</div>
                        <p className="text-[10px] uppercase tracking-widest font-black text-gray-600 mt-1">Price</p>
                      </div>
                      <div className="flex-shrink-0">
                        <div className="text-xl font-black text-blue-500">{listing.views || 0}</div>
                        <p className="text-[10px] uppercase tracking-widest font-black text-gray-600 mt-1">Views</p>
                      </div>
                      <div className="flex-shrink-0">
                        <div className="text-xl font-black text-indigo-500">{listing.leads || 0}</div>
                        <p className="text-[10px] uppercase tracking-widest font-black text-gray-600 mt-1">Leads</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Link 
                        to={`/property/${listing.id}`}
                        className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button 
                        onClick={() => handleDelete(listing.id)}
                        className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl hover:bg-red-500/20 transition-colors text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-black flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-indigo-500" />
                Active Leads
              </h3>
              <div className="space-y-4">
                {inquiries.length === 0 ? (
                  <div className="p-8 rounded-3xl bg-white/5 border border-white/10 text-center">
                    <p className="text-xs text-gray-600 font-black uppercase tracking-widest">No inquiries yet</p>
                  </div>
                ) : (
                  inquiries.map((inq) => (
                    <div key={inq.id} className="p-6 rounded-3xl bg-slate-900 border border-white/5 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-sm">{inq.tenant_name}</h4>
                          <Link to={`/property/${inq.property_id}`} className="text-[10px] text-blue-500 font-bold uppercase tracking-widest hover:underline">View Property</Link>
                        </div>
                        <span className="px-2 py-1 bg-blue-500/10 rounded-lg text-[8px] font-black uppercase text-blue-400">New</span>
                      </div>
                      <p className="text-xs text-gray-400 leading-relaxed italic bg-black/20 p-3 rounded-xl border border-white/5">
                        "{inq.message}"
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
