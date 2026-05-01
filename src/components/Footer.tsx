import { Link } from 'react-router-dom';
import { House, Twitter, Instagram, Linkedin, Mail } from 'lucide-react';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-white/5 pt-16 pb-24 lg:pt-24 lg:pb-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <Link to="/">
              <Logo size={32} />
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed">
              Redefining real estate in Akwa Ibom. We help you find spaces that match your lifestyle, not just your budget.
            </p>
            <div className="flex gap-4">
              <Twitter className="w-5 h-5 text-gray-500 hover:text-white cursor-pointer transition-colors" />
              <Instagram className="w-5 h-5 text-gray-500 hover:text-white cursor-pointer transition-colors" />
              <Linkedin className="w-5 h-5 text-gray-500 hover:text-white cursor-pointer transition-colors" />
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-widest text-gray-400">Discover</h4>
            <ul className="space-y-4">
              <li><Link to="/search?category=rent" className="text-gray-500 hover:text-white text-sm transition-colors">Residential Rent</Link></li>
              <li><Link to="/search?category=sale" className="text-gray-500 hover:text-white text-sm transition-colors">Properties for Sale</Link></li>
              <li><Link to="/search?category=shortlet" className="text-gray-500 hover:text-white text-sm transition-colors">Luxury Shortlets</Link></li>
              <li><Link to="/search?category=serviced" className="text-gray-500 hover:text-white text-sm transition-colors">Serviced Apartments</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-widest text-gray-400">Company</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-gray-500 hover:text-white text-sm transition-colors">About Us</a></li>
              <li><a href="#" className="text-gray-500 hover:text-white text-sm transition-colors">Our Trust Policy</a></li>
              <li><a href="#" className="text-gray-500 hover:text-white text-sm transition-colors">Agents Program</a></li>
              <li><a href="#" className="text-gray-500 hover:text-white text-sm transition-colors">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-widest text-gray-400">Newsletter</h4>
            <p className="text-gray-500 text-sm mb-4">Get the latest property deals in Akwa Ibom.</p>
            <div className="relative">
              <input 
                type="email" 
                placeholder="email@example.com"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
              <button className="absolute right-2 top-1.5 p-1.5 bg-blue-600 rounded-md hover:bg-blue-500 transition-colors">
                <Mail className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-10 border-t border-white/5 text-gray-600 text-xs pb-8 md:pb-0">
          <p>© 2026 AuraHaven Technologies. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
