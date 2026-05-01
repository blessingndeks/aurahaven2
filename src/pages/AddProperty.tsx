import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Building, MapPin, DollarSign, Image as ImageIcon, Plus, Trash2, ArrowLeft, Loader2 } from 'lucide-react';
import { useUser } from '@clerk/clerk-react';
import { propertyService } from '../lib/propertyService';
import { cn } from '../lib/utils';

import imageCompression from 'browser-image-compression';

export function AddProperty() {
  const { user: clerkUser } = useUser();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [compressionProgress, setCompressionProgress] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const uploadProgressRef = React.useRef<number[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    category: 'rent',
    bedrooms: '',
    bathrooms: '',
    amenities: [] as string[]
  });

  const AMENITIES_LIST = [
    'Fast WiFi', 'Parking', 'Pool', 'Gym', 'Balcony', '24/7 Security', 
    'Elevator', 'Back-up Power', 'Water Heater', 'Air Conditioning', 
    'Furnished', 'Workspace'
  ];

  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      setImages(prev => [...prev, ...selectedFiles]);
      
      const newPreviews = selectedFiles.map(file => URL.createObjectURL(file as Blob));
      setImagePreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clerkUser) return;
    if (images.length === 0) {
      setError("Please upload at least one image.");
      return;
    }

    setLoading(true);
    setError(null);
    setCompressionProgress(0);

    try {
      // Compress images before upload
      const compressedImages = await Promise.all(
        images.map(async (file) => {
          const options = {
            maxSizeMB: 1,
            maxWidthOrHeight: 1600, // Slightly smaller for faster uploads
            useWebWorker: false, // More stable in iframe environment
            onProgress: (progress: number) => {
              // This is a rough estimation across all images
              setCompressionProgress(prev => Math.min(99, prev + (progress / images.length)));
            }
          };
          try {
            console.log(`Compressing ${file.name}...`);
            return await imageCompression(file, options);
          } catch (error) {
            console.error("Compression failed for a file:", error);
            return file; // Fallback to original if compression fails
          }
        })
      );

      setCompressionProgress(100);
      uploadProgressRef.current = new Array(images.length).fill(0);

      // Upload images to Firebase Storage
      const uploadPromises = compressedImages.map((file, index) => 
        propertyService.uploadImage(file, 'properties', (p) => {
          uploadProgressRef.current[index] = p;
          const totalProgress = uploadProgressRef.current.reduce((a, b) => a + b, 0);
          setUploadProgress(totalProgress / images.length);
        })
      );
      const uploadedUrls = await Promise.all(uploadPromises);

      await propertyService.createProperty({
        title: formData.title,
        description: formData.description,
        price: Number(formData.price),
        location: formData.location,
        category: formData.category as any,
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        amenities: formData.amenities,
        images: uploadedUrls,
        landlord_id: clerkUser.id,
        is_available: true
      });
      navigate('/dashboard/landlord');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 hover:text-white mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      <div className="space-y-4 mb-12">
        <h1 className="text-4xl font-black tracking-tight">List New Property</h1>
        <p className="text-gray-500 font-medium">Provide detailed information to attract the best tenants.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm font-medium">
            {error}
          </div>
        )}

        <div className="bg-slate-900 border border-white/5 p-8 rounded-[32px] space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Property Title</label>
            <input 
              required
              type="text" 
              placeholder="e.g. Modern Minimalist Penthouse"
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:outline-none focus:border-blue-500 transition-all font-medium"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Description</label>
            <textarea 
              required
              rows={4}
              placeholder="Describe the unique features and vibe of the space..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:outline-none focus:border-blue-500 transition-all font-medium resize-none"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Location</label>
              <div className="relative group">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input 
                  required
                  type="text" 
                  placeholder="e.g. Shelter Afrique, Uyo"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pl-10 focus:outline-none focus:border-blue-500 transition-all font-medium"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Category</label>
              <select 
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:outline-none focus:border-blue-500 transition-all font-medium appearance-none"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
              >
                <option value="rent">Residential Rent</option>
                <option value="sale">Property Sale</option>
                <option value="shortlet">Shortlet Suite</option>
                <option value="serviced">Serviced Apartment</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Price (₦)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-500">₦</span>
                <input 
                  required
                  type="number" 
                  placeholder="0.00"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:outline-none focus:border-blue-500 transition-all font-medium pl-8"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Bedrooms</label>
              <input 
                required
                type="number" 
                placeholder="2"
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:outline-none focus:border-blue-500 transition-all font-medium"
                value={formData.bedrooms}
                onChange={(e) => setFormData({...formData, bedrooms: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Bathrooms</label>
              <input 
                required
                type="number" 
                placeholder="2"
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:outline-none focus:border-blue-500 transition-all font-medium"
                value={formData.bathrooms}
                onChange={(e) => setFormData({...formData, bathrooms: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-black uppercase tracking-widest text-gray-500">Amenities & Features</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {AMENITIES_LIST.map((amenity) => (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => {
                    const current = formData.amenities;
                    if (current.includes(amenity)) {
                      setFormData({ ...formData, amenities: current.filter(a => a !== amenity) });
                    } else {
                      setFormData({ ...formData, amenities: [...current, amenity] });
                    }
                  }}
                  className={cn(
                    "p-3 rounded-xl text-[10px] font-black uppercase tracking-tight border transition-all text-center h-full flex items-center justify-center min-h-[44px]",
                    formData.amenities.includes(amenity)
                      ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20"
                      : "bg-white/5 border-white/10 text-gray-500 hover:bg-white/10 hover:border-white/20"
                  )}
                >
                  {amenity}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Property Imagery</label>
            <div 
              className="relative group border-2 border-dashed border-white/10 rounded-3xl p-12 text-center hover:border-blue-500 transition-all cursor-pointer bg-white/[0.02]"
              onClick={() => document.getElementById('image-upload')?.click()}
            >
              <input 
                id="image-upload"
                type="file" 
                multiple
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
              <div className="space-y-2">
                <div className="w-16 h-16 bg-blue-600/10 rounded-full flex items-center justify-center mx-auto">
                  <ImageIcon className="w-8 h-8 text-blue-500" />
                </div>
                <div>
                  <p className="font-bold">Select high-quality images</p>
                  <p className="text-xs text-gray-500">Drag and drop or click to browse</p>
                </div>
              </div>
            </div>

            {imagePreviews.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 group">
                    <img src={preview} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeImage(index); }}
                      className="absolute top-2 right-2 p-1 bg-red-500 rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[10px] text-gray-600 font-medium">Pro tip: Include shots of the living area, kitchen, and the view.</p>
          </div>
        </div>

        <button 
          disabled={loading}
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 text-white p-6 rounded-2xl font-black text-lg transition-all shadow-2xl shadow-blue-600/20 flex flex-col items-center justify-center gap-2"
        >
          <div className="flex items-center justify-center gap-3">
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Plus className="w-6 h-6" />}
            <span>
              {loading 
                ? (compressionProgress < 100 
                    ? `Optimizing ${images.length} photos...` 
                    : `Uploading to Cloud (${Math.round(uploadProgress)}%)...`) 
                : 'Publish Listing'}
            </span>
          </div>
          
          {loading && (
            <div className="w-full max-w-xs bg-white/10 h-1.5 rounded-full overflow-hidden mt-3 shadow-inner">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${compressionProgress < 100 ? compressionProgress : uploadProgress}%` }}
                className={cn(
                  "h-full transition-all duration-300",
                  compressionProgress < 100 ? "bg-amber-500" : "bg-blue-500"
                )}
              />
            </div>
          )}
        </button>
      </form>
    </div>
  );
}
