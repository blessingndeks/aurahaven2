import React, { useState, useEffect } from 'react';
import { MapPin, Bed, Droplets, Heart, ExternalLink, Loader2, Eye, ShoppingCart } from 'lucide-react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { propertyService } from '../lib/propertyService';
import { db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import type { Property } from '../types';

interface PropertyCardProps {
  property: Property;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const { user: clerkUser } = useUser();
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!clerkUser) return;
    
    // Listen to user profile for favorite updates
    const unsubscribe = onSnapshot(doc(db, 'user_profiles', clerkUser.id), (docSnap) => {
      if (docSnap.exists()) {
        const saved = docSnap.data().saved_properties || [];
        setIsFavorite(saved.includes(property.id));
      }
    });

    return () => unsubscribe();
  }, [property.id, clerkUser]);

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!clerkUser) {
      alert("Please sign in to save properties!");
      return;
    }

    setLoading(true);
    try {
      await propertyService.toggleFavorite(property.id, clerkUser.id, !isFavorite);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate('/checkout', { state: { property } });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group bg-slate-900 border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition-all"
    >
      <Link to={`/property/${property.id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img 
            src={property.images[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80'} 
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
          
          <div className="absolute top-3 left-3">
            <span className="px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-md text-[9px] font-black uppercase tracking-widest text-white border border-white/10">
              {property.category}
            </span>
          </div>

          <button 
            onClick={handleToggleFavorite}
            disabled={loading}
            className={`absolute top-3 right-3 p-2 rounded-lg backdrop-blur-md border border-white/10 transition-all z-10 ${
              isFavorite ? 'bg-red-500 text-white' : 'bg-black/40 text-white hover:bg-white/10'
            }`}
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            )}
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 text-[10px] font-bold uppercase tracking-tight">
              <MapPin className="w-3 h-3 text-blue-500" />
              <span>{property.location}</span>
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1">
              {property.title}
            </h3>
          </div>

          <div className="flex items-center justify-between py-3 border-y border-white/5">
            <div className="flex items-center gap-1.5">
              <Bed className="w-3.5 h-3.5 text-blue-500" />
              <span className="text-sm font-bold text-white">{property.bedrooms}</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase">Beds</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-blue-500" />
              <span className="text-sm font-bold text-white">{property.bathrooms}</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase">Baths</span>
            </div>
            <div className="flex items-center gap-1.5 font-bold">
              <Eye className="w-3.5 h-3.5 text-slate-600" />
              <span className="text-xs text-slate-500">{property.views || 0}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="text-2xl font-black text-white">
              ₦{property.price.toLocaleString()}
              <span className="text-[10px] text-slate-600 ml-1 uppercase font-bold">
                {property.category === 'sale' ? '' : '/ yr'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {property.category === 'sale' && property.is_available && (
                <button
                  onClick={handleBuyNow}
                  className="px-3 py-2 bg-blue-600 text-white rounded-lg text-[10px] font-black uppercase tracking-tight hover:bg-blue-700 transition-all"
                >
                  Buy Now
                </button>
              )}
              <div className="p-2.5 bg-white/5 border border-white/5 rounded-lg text-slate-500 group-hover:bg-blue-600 group-hover:text-white transition-all">
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
