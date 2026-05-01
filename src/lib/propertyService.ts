import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  getDocs, 
  getDoc,
  serverTimestamp,
  orderBy,
  limit,
  onSnapshot,
  increment,
  arrayUnion,
  arrayRemove,
  setDoc
} from 'firebase/firestore';
import { db, storage } from './firebase';
import { ref, uploadBytes, getDownloadURL, uploadBytesResumable } from 'firebase/storage';
import type { Property, Inquiry } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const COLLECTION_NAME = 'properties';
const INQUIRIES_COLLECTION = 'inquiries';

export const propertyService = {
  async uploadImage(file: File | Blob, path: string, onProgress?: (progress: number) => void) {
    try {
      const fileName = file instanceof File ? file.name : 'upload.jpg';
      const storageRef = ref(storage, `${path}/${Date.now()}_${fileName}`);
      
      console.log(`Starting upload to ${path}...`);

      if (onProgress) {
        return new Promise<string>((resolve, reject) => {
          const uploadTask = uploadBytesResumable(storageRef, file);
          
          const unsubscribe = uploadTask.on('state_changed', 
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              console.log(`Upload progress: ${progress.toFixed(2)}%`);
              onProgress(progress);
            }, 
            (error) => {
              console.error("Storage Task Error:", error);
              unsubscribe();
              reject(error);
            }, 
            async () => {
              try {
                console.log("Upload complete, getting download URL...");
                const url = await getDownloadURL(uploadTask.snapshot.ref);
                unsubscribe();
                resolve(url);
              } catch (err) {
                console.error("Error getting download URL:", err);
                reject(err);
              }
            }
          );
        });
      }

      console.log("Using non-resumable uploadBytes...");
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      return url;
    } catch (error) {
      console.error("Storage Error:", error);
      throw error;
    }
  },

  async getAllProperties(filters?: { 
    category?: string; 
    location?: string;
    minPrice?: number;
    maxPrice?: number;
    beds?: number;
    baths?: number;
  }) {
    try {
      let q = query(collection(db, COLLECTION_NAME), orderBy('created_at', 'desc'));
      
      if (filters?.category && filters.category.toLowerCase() !== 'all') {
        q = query(q, where('category', '==', filters.category.toLowerCase()));
      }

      // Note: Firestore has limitations on multiple inequality filters
      // For price, we'll do client-side filtering if complex, but simple where works if single
      const snapshot = await getDocs(q);
      let results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Property));

      // Client-side filtering for more granular controls
      if (filters) {
        if (filters.minPrice) results = results.filter(p => p.price >= filters.minPrice!);
        if (filters.maxPrice) results = results.filter(p => p.price <= filters.maxPrice!);
        if (filters.beds) results = results.filter(p => p.bedrooms >= filters.beds!);
        if (filters.baths) results = results.filter(p => p.bathrooms >= filters.baths!);
        if (filters.location) results = results.filter(p => p.location.toLowerCase().includes(filters.location!.toLowerCase()));
      }

      return results;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
    }
  },

  async getPropertyById(id: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Property;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${COLLECTION_NAME}/${id}`);
    }
  },

  async incrementView(id: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await updateDoc(docRef, {
        views: increment(1)
      });
    } catch (error) {
      console.error("View tracking error:", error);
    }
  },

  async getLandlordProperties(landlordId: string) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME), 
        where('landlord_id', '==', landlordId),
        orderBy('created_at', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Property));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
    }
  },

  async createProperty(propertyData: Omit<Property, 'id' | 'created_at'>) {
    try {
      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        ...propertyData,
        created_at: serverTimestamp(),
        views: 0,
        leads: 0,
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTION_NAME);
    }
  },

  async updateProperty(id: string, updates: Partial<Property>) {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await updateDoc(docRef, {
        ...updates,
        updated_at: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${id}`);
    }
  },

  async deleteProperty(id: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${id}`);
    }
  },

  // Favorites
  async toggleFavorite(propertyId: string, userId: string, isFavorite: boolean) {
    try {
      const userRef = doc(db, 'user_profiles', userId);
      await updateDoc(userRef, {
        saved_properties: isFavorite ? arrayUnion(propertyId) : arrayRemove(propertyId)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'user_profiles');
    }
  },

  // Inquiries
  async sendInquiry(userId: string, data: { property_id: string; landlord_id: string; message: string; tenant_name: string }) {
    try {
      const inquiryRef = await addDoc(collection(db, INQUIRIES_COLLECTION), {
        ...data,
        tenant_id: userId,
        status: 'pending',
        created_at: serverTimestamp(),
      });
      
      // Update leads count on property
      const propertyRef = doc(db, COLLECTION_NAME, data.property_id);
      await updateDoc(propertyRef, {
        leads: increment(1)
      });

      return inquiryRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, INQUIRIES_COLLECTION);
    }
  },

  async getLandlordInquiries(landlordId: string) {
    try {
      const q = query(
        collection(db, INQUIRIES_COLLECTION),
        where('landlord_id', '==', landlordId),
        orderBy('created_at', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Inquiry));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, INQUIRIES_COLLECTION);
    }
  }
};
