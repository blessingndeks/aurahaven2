import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, Bed, Droplets, Heart, Share2, ShieldCheck, 
  CheckCircle2, Phone, MessageSquare, ChevronRight, 
  ArrowLeft, Loader2, Image as ImageIcon, Building,
  ChevronLeft, Calendar, Clock, Eye, ShoppingCart
} from 'lucide-react';
import { useUser } from '@clerk/clerk-react';
import { propertyService } from '../lib/propertyService';
import type { Property } from '../types';

export function PropertyDetails() {
  const { id } = useParams<{ id: string }>();
  const { user: clerkUser } = useUser();
  const navigate = useNavigate();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [sendingInquiry, setSendingInquiry] = useState(false);
  const [inquiryMessage, setInquiryMessage] = useState('I am interested in this property. Is it still available for viewing?');
  const [showInquirySent, setShowInquirySent] = useState(false);
  
  // Carousel State
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Viewing Selection State
  const [viewingDate, setViewingDate] = useState('');
  const [viewingTime, setViewingTime] = useState('');

  useEffect(() => {
    const fetchProperty = async () => {
      if (!id) return;
      try {
        const data = await propertyService.getPropertyById(id);
        setProperty(data);
        // Track view
        await propertyService.incrementView(id);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  // Update message when date/time changes
  useEffect(() => {
    if (viewingDate && viewingTime) {
      setInquiryMessage(`Hi, I'm interested in viewing this property on ${viewingDate} at ${viewingTime}. Does this work for you?`);
    }
  }, [viewingDate, viewingTime]);

  const handleSendInquiry = async () => {
    if (!clerkUser) {
      alert("Please sign in to send an inquiry!");
      return;
    }
    if (!property) return;

    setSendingInquiry(true);
    try {
      await propertyService.sendInquiry(clerkUser.id, {
        property_id: property.id,
        landlord_id: property.landlord_id,
        message: inquiryMessage,
        tenant_name: clerkUser.fullName || 'Interested Tenant'
      });
      setShowInquirySent(true);
      setTimeout(() => setShowInquirySent(false), 5000);
    } catch (err) {
      console.error(err);
      alert("Failed to send inquiry. Please try again.");
    } finally {
      setSendingInquiry(false);
    }
  };

  const nextImage = () => {
    if (!property) return;
    setCurrentImageIndex((prev) => (prev + 1) % property.images.length);
  };

  const prevImage = () => {
    if (!property) return;
    setCurrentImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
        <p className="text-gray-500 font-medium">Loading sanctuary details...</p>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-32 text-center space-y-8 text-slate-50">
        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto">
          <MapPin className="w-10 h-10 text-gray-700" />
        </div>
        <h1 className="text-4xl font-bold">Property not found</h1>
        <p className="text-gray-500 max-w-sm mx-auto">The listing you are looking for might have been moved or archived.</p>
        <Link to="/search" className="inline-block bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold">
          Browse Active Spaces
        </Link>
      </div>
    );
  }

  const prop = property;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 mb-8">
        <Link to="/" className="hover:text-white transition-colors">AuraHaven</Link>
        <ChevronRight className="w-3 h-3" />
        <Link to="/search" className="hover:text-white transition-colors">Properties</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-gray-300 truncate">{prop.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-12">
          
          {/* Interactive Carousel */}
          <div className="relative aspect-[16/9] md:aspect-[21/9] rounded-2xl overflow-hidden border border-white/5 bg-slate-900 group">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImageIndex}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                src={prop.images[currentImageIndex]}
                alt={`${prop.title} - Image ${currentImageIndex + 1}`}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>

            {/* Navigation Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            
            <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-6 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              <button 
                onClick={prevImage}
                className="p-2.5 rounded-lg bg-black/60 backdrop-blur-md text-white border border-white/10 hover:bg-blue-600 transition-all pointer-events-auto"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={nextImage}
                className="p-2.5 rounded-lg bg-black/60 backdrop-blur-md text-white border border-white/10 hover:bg-blue-600 transition-all pointer-events-auto"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Indicators */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-1 z-10">
              {prop.images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentImageIndex(i)}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    i === currentImageIndex ? 'w-6 bg-blue-500' : 'w-1.5 bg-white/30 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>

            <div className="absolute top-4 right-4 z-10">
              <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-lg px-2.5 py-1.5 flex items-center gap-2 text-white">
                <ImageIcon className="w-3.5 h-3.5 text-blue-400" />
                <span className="text-[10px] font-black">{currentImageIndex + 1} / {prop.images.length}</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-3 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold uppercase tracking-widest">
                  <CheckCircle2 className="w-3 h-3" /> Verified Listing
                </div>
                <h1 className="text-4xl md:text-5xl font-black leading-tight">{prop.title}</h1>
                <div className="flex items-center gap-2 text-gray-500 font-medium">
                  <MapPin className="w-4 h-4 text-blue-500" />
                  {prop.location}
                </div>
              </div>
              <div className="flex gap-4">
                <button className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-red-500 hover:text-white transition-all group">
                  <Heart className="w-5 h-5 group-hover:fill-current" />
                </button>
                <button className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-blue-600 hover:text-white transition-all">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-y border-white/5">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Bedrooms</p>
                <div className="flex items-center gap-2">
                  <Bed className="w-5 h-5 text-blue-500" />
                  <span className="text-xl font-bold">{prop.bedrooms}</span>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Bathrooms</p>
                <div className="flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-blue-500" />
                  <span className="text-xl font-bold">{prop.bathrooms}</span>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Views</p>
                <div className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-blue-500" />
                  <span className="text-xl font-bold">{prop.views || 0}</span>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Price Type</p>
                <span className="text-white font-bold">{prop.category === 'sale' ? 'One-off Payment' : 'Yearly Rent'}</span>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-2xl font-black text-white flex items-center gap-2">
                <span className="w-8 h-1 bg-blue-500 rounded-full" />
                The Experience
              </h3>
              <p className="text-gray-400 leading-relaxed text-lg whitespace-pre-line">
                {prop.description}
              </p>
            </div>

            {prop.amenities && prop.amenities.length > 0 && (
              <div className="space-y-6 pt-6">
                <h3 className="text-2xl font-black text-white flex items-center gap-2">
                  <span className="w-8 h-1 bg-indigo-500 rounded-full" />
                  Amenities
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {prop.amenities.map((amenity, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-3 p-5 rounded-3xl bg-slate-900 border border-white/5 text-sm font-semibold group hover:border-blue-500/30 transition-all"
                    >
                      <div className="w-2 h-2 rounded-full bg-blue-500 group-hover:scale-150 transition-transform"></div>
                      {amenity}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className="lg:col-span-4 space-y-6">
          <div className="sticky top-28 space-y-6">
            <div className="bg-slate-900 border border-white/5 rounded-2xl p-8 shadow-2xl space-y-8">
              <div className="space-y-1 text-center">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Listed Price</p>
                <div className="text-5xl font-black tracking-tighter text-white">₦{prop.price.toLocaleString()}</div>
                <p className="text-slate-500 text-xs font-bold mt-2 uppercase tracking-wide">
                  {prop.category === 'sale' ? 'One-off payment' : 'Yearly contract'}
                </p>
              </div>

              {prop.category === 'sale' && prop.is_available && (
                <button 
                  onClick={() => navigate('/checkout', { state: { property: prop } })}
                  className="w-full bg-white text-black p-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all hover:bg-slate-100"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Proceed to Checkout
                </button>
              )}

              <div className="space-y-6 border-t border-white/5 pt-8">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Book a Viewing</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1 block">Date</label>
                    <input 
                      type="date"
                      value={viewingDate}
                      onChange={(e) => setViewingDate(e.target.value)}
                      className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-[11px] text-white focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1 block">Time</label>
                    <input 
                      type="time"
                      value={viewingTime}
                      onChange={(e) => setViewingTime(e.target.value)}
                      className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-[11px] text-white focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] font-bold text-gray-500 uppercase ml-1 block">Message</label>
                  <textarea 
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-4 text-xs focus:border-blue-500 outline-none min-h-[100px] resize-none"
                    placeholder="Tell us about yourself..."
                  />
                </div>

                <div className="pt-2">
                {showInquirySent ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl text-emerald-400 text-sm font-bold flex items-center gap-3"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    Inquiry sent successfully!
                  </motion.div>
                ) : (
                  <button 
                    onClick={handleSendInquiry}
                    disabled={sendingInquiry}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
                  >
                    {sendingInquiry ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
                    Book Viewing
                  </button>
                )}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <button className="flex items-center justify-center gap-2 p-4 rounded-xl bg-slate-950 border border-white/5 font-black text-[10px] hover:bg-white/5 transition-all group">
                    <Phone className="w-3.5 h-3.5 text-blue-500 group-hover:scale-125 transition-transform" />
                    Call Now
                  </button>
                  <button className="flex items-center justify-center gap-2 p-4 rounded-xl bg-slate-950 border border-white/5 font-black text-[10px] hover:bg-white/5 transition-all group">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-500 group-hover:scale-125 transition-transform" />
                    Live Chat
                  </button>
                </div>
              </div>

              <div className="pt-8 border-t border-white/5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/10 bg-blue-600/10 flex items-center justify-center">
                  <Building className="w-6 h-6 text-blue-500" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-white text-[13px] truncate">Verified Partner</p>
                  <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mt-0.5">AuraHaven Certified</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/50 space-y-3">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <ShieldCheck className="w-4 h-4 text-blue-500" />
                Protected Listing
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                Every property on AuraHaven undergoes inspection. We handle the paperwork so you can focus on the lifestyle.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
