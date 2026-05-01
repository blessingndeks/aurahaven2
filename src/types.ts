export type UserRole = 'tenant' | 'landlord';

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  category: 'rent' | 'shortlet' | 'sale' | 'serviced' | 'commercial' | 'residential rent';
  bedrooms: number;
  bathrooms: number;
  images: string[];
  landlord_id: string;
  created_at: string;
  is_available: boolean;
  amenities?: string[];
  views?: number;
  leads?: number;
}

export interface Inquiry {
  id: string;
  property_id: string;
  tenant_id: string;
  landlord_id: string;
  message: string;
  status: 'pending' | 'responded' | 'closed';
  created_at: string;
  tenant_name?: string;
  property_title?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  phone?: string;
  location?: string;
  bio?: string;
  saved_properties?: string[];
  created_at: string;
  updated_at?: string;
}
