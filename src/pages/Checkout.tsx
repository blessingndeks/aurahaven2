import React from 'react';
import { motion } from 'motion/react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  CreditCard, 
  ArrowLeft, 
  CheckCircle2, 
  Building,
  ShieldCheck,
  Smartphone,
  Lock
} from 'lucide-react';
import { Logo } from '../components/Logo';

export function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const property = location.state?.property;

  if (!property) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">No property selected</h2>
        <Link to="/" className="text-blue-500 hover:underline">Back to home</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20">
      <div className="max-w-7xl mx-auto px-6 pt-12">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8 font-bold text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back to detail
        </button>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main Checkout Section */}
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-2">
              <h1 className="text-4xl font-black tracking-tight">Complete Purchase</h1>
              <p className="text-slate-400">Secure your premium property at AuraHaven.</p>
            </div>

            {/* Payment Methods */}
            <div className="bg-[#0f172a] border border-white/5 rounded-[32px] p-8 space-y-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-500" /> Payment Methods
              </h2>
              
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-6 bg-blue-600 border border-blue-400/20 rounded-2xl relative">
                  <CheckCircle2 className="absolute top-4 right-4 w-5 h-5 text-white" />
                  <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center mb-4">
                    <CreditCard className="w-6 h-6 text-white" />
                  </div>
                  <div className="font-bold">Card Payment</div>
                  <div className="text-xs text-blue-200">Visa, Mastercard, Verve</div>
                </div>
                
                <div className="p-6 bg-[#020617] border border-white/5 rounded-2xl opacity-50 cursor-not-allowed">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center mb-4">
                    <Smartphone className="w-6 h-6 text-slate-500" />
                  </div>
                  <div className="font-bold">Bank Transfer</div>
                  <div className="text-xs text-slate-600">Coming Soon</div>
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Cardholder Name</label>
                  <input 
                    type="text"
                    placeholder="Blessing Gabbie"
                    className="w-full bg-[#020617] border border-white/5 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-all font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Card Number</label>
                  <input 
                    type="text"
                    placeholder="0000 0000 0000 0000"
                    className="w-full bg-[#020617] border border-white/5 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-all font-medium"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Expiry Date</label>
                    <input 
                      type="text"
                      placeholder="MM/YY"
                      className="w-full bg-[#020617] border border-white/5 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-all font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">CVV</label>
                    <input 
                      type="text"
                      placeholder="123"
                      className="w-full bg-[#020617] border border-white/5 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-all font-medium"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap gap-8 items-center px-4">
              <div className="flex items-center gap-3 text-slate-500">
                <ShieldCheck className="w-5 h-5" />
                <span className="text-sm font-medium">Bank-level Security</span>
              </div>
              <div className="flex items-center gap-3 text-slate-500">
                <Lock className="w-5 h-5" />
                <span className="text-sm font-medium">SSL Encrypted</span>
              </div>
              <div className="flex items-center gap-3 text-slate-500">
                <Logo size={20} showText={false} className="opacity-20 grayscale" />
                <span className="text-sm font-medium">AuraHaven Guarantee</span>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            <div className="bg-[#0f172a] border border-white/5 rounded-[32px] p-6 sticky top-24">
              <h3 className="text-lg font-bold mb-6">Property Summary</h3>
              
              <div className="flex gap-4 mb-8">
                <img 
                  src={property.images[0]} 
                  alt={property.title}
                  className="w-24 h-24 object-cover rounded-2xl"
                />
                <div className="flex-1">
                  <h4 className="font-bold text-white line-clamp-1">{property.title}</h4>
                  <p className="text-slate-500 text-sm flex items-center gap-1 mt-1">
                    <Building className="w-3 h-3" /> {property.location}
                  </p>
                  <p className="text-blue-500 font-black mt-2">
                    ₦{property.price.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="space-y-4 border-t border-white/5 pt-6">
                <div className="flex justify-between text-slate-400 text-sm font-medium">
                  <span>Selling Price</span>
                  <span className="text-white">₦{property.price.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-400 text-sm font-medium">
                  <span>Legal Fees (5%)</span>
                  <span className="text-white">₦{(property.price * 0.05).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-400 text-sm font-medium">
                  <span>Agent Fees (5%)</span>
                  <span className="text-white">₦{(property.price * 0.05).toLocaleString()}</span>
                </div>
                <div className="pt-4 border-t border-white/5 flex justify-between items-end">
                  <span className="font-bold text-slate-400">Total</span>
                  <span className="text-3xl font-black text-white">₦{(property.price * 1.1).toLocaleString()}</span>
                </div>
              </div>

              <button 
                onClick={() => alert("Payment processing... (Demo Only)")}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white p-5 rounded-2xl font-black mt-8 transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98]"
              >
                Confirm Purchase
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
