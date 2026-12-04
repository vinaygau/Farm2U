import { createClient } from '@supabase/supabase-js';
import type { B2BPartnerAccount } from './components/business/B2BRegistrationModal';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://lyfeejdjniehlwsophhu.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const hasValidCredentials = supabaseAnonKey && supabaseAnonKey !== 'placeholder-anon-key-replace-with-yours';

export const supabase = hasValidCredentials
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

if (!supabase) {
  console.warn('⚠️ Supabase credentials not configured. Operating in robust LocalStorage offline simulation mode.');
}

// =====================================================================
// REAL-TIME SYNCHRONIZATION ADAPTERS (WITH LOCAL STORAGE FALLBACKS)
// =====================================================================

export interface SupabaseAuthResult {
  success: boolean;
  needsEmailConfirmation?: boolean;
  user?: {
    name: string;
    email: string;
    role: 'customer' | 'farmer' | 'restaurant' | 'delivery' | 'admin';
  };
  error?: string;
}

export async function syncSignIn(email: string, password: string): Promise<SupabaseAuthResult> {
  if (!supabase) {
    return { success: false, error: 'Offline simulation mode' };
  }
  try {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (authError) throw authError;

    if (authData?.user) {
      let profileName = email.split('@')[0] || 'Grower Partner';
      profileName = profileName.charAt(0).toUpperCase() + profileName.slice(1);
      let profileRole: 'customer' | 'farmer' | 'restaurant' | 'delivery' | 'admin' = 'customer';

      try {
        const { data: profile, error: pError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authData.user.id)
          .single();

        if (!pError && profile) {
          profileName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || profileName;
          profileRole = profile.role as any || 'customer';
        }
      } catch (pe) {
        console.warn('Could not read user profile from database, using email prefix fallback:', pe);
      }

      return {
        success: true,
        user: {
          name: profileName,
          email: authData.user.email || email,
          role: (profileRole === 'restaurant' ? 'customer' : profileRole) as any || 'customer'
        }
      };
    }
  } catch (e: any) {
    console.error('Supabase signIn failed:', e);
    return { success: false, error: e.message || 'Authentication failed' };
  }
  return { success: false, error: 'Unknown authentication state' };
}

export async function syncSignUp(email: string, password: string, fullName: string, role: 'customer' | 'farmer'): Promise<SupabaseAuthResult> {
  if (!supabase) {
    return { success: false, error: 'Offline simulation mode' };
  }
  try {
    const names = fullName.split(' ');
    const firstName = names[0] || 'User';
    const lastName = names.slice(1).join(' ') || '';

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: {
          first_name: firstName,
          last_name: lastName,
          role: role
        }
      }
    });
    if (authError) throw authError;

    if (authData?.user && !authData.session) {
      return { success: true, needsEmailConfirmation: true };
    }

    if (authData?.user) {
      return {
        success: true,
        user: {
          name: fullName,
          email: authData.user.email || email,
          role: role
        }
      };
    }
  } catch (e: any) {
    console.error('Supabase signUp failed:', e);
    return { success: false, error: e.message || 'Registration failed' };
  }
  return { success: false, error: 'Unknown registration state' };
}

export async function resendSignupConfirmation(email: string): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Authentication is not configured on this deployment.' };
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: `${window.location.origin}/` }
  });
  return error ? { success: false, error: error.message } : { success: true };
}

export interface ProductSync {
  id: number;
  name: string;
  category: string;
  farmer: string;
  location: string;
  price: number;
  unit: string;
  rating: number;
  reviews: number;
  img: string;
  badge: string;
  organic: boolean;
  stock?: number;
}

// 1. PRODUCTS & CROPS SYNC
export async function syncGetProducts(fallbackList: ProductSync[]): Promise<ProductSync[]> {
  if (!supabase) return fallbackList;
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*, farmers(farm_name, farm_location, profiles(first_name, last_name))');

    if (error) throw error;
    if (data && data.length > 0) {
      return data.map(p => ({
        id: Number(p.id),
        name: p.name,
        category: p.category,
        farmer: p.farmers?.farm_name || 'Grower Partner',
        location: p.farmers?.farm_location || 'Bengaluru, KA',
        price: Number(p.price),
        unit: p.unit_type,
        rating: Number(p.rating || 5.0),
        reviews: 1,
        img: Array.isArray(p.image_urls) && p.image_urls[0] ? p.image_urls[0] : './images/onions.jpg',
        badge: 'DIRECT FROM FARM',
        organic: true,
        stock: p.stock_quantity
      }));
    }
  } catch (e) {
    console.error('Supabase fetch products failed, using fallback:', e);
  }
  return fallbackList;
}

export async function syncPublishProduct(newCrop: any): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) return false;

    const { data: farmer, error: fError } = await supabase
      .from('farmers')
      .select('id')
      .eq('user_id', userData.user.id)
      .single();

    if (fError || !farmer) {
      console.warn('No farmer registration found in database for user.');
      return false;
    }

    const { error } = await supabase.from('products').insert([{
      farmer_id: farmer.id,
      name: newCrop.name,
      category: (newCrop.category || 'vegetables').toLowerCase(),
      price: newCrop.price,
      unit_type: newCrop.unit,
      stock_quantity: 100,
      image_urls: [newCrop.img || './images/onions.jpg']
    }]);

    if (error) throw error;
    return true;
  } catch (e) {
    console.error('Supabase publish product failed:', e);
    return false;
  }
}

// 2. B2B ENTERPRISE PROFILE SYNC
export async function syncGetEnterpriseProfiles(fallbackStore: Record<string, B2BPartnerAccount>): Promise<Record<string, B2BPartnerAccount>> {
  if (!supabase) return fallbackStore;
  try {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) return fallbackStore;

    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .eq('user_id', userData.user.id);

    if (error) throw error;
    if (data && data.length > 0) {
      const store: Record<string, B2BPartnerAccount> = { ...fallbackStore };
      data.forEach(r => {
        const cat = r.business_type || 'Restaurants';
        store[cat] = {
          id: r.id,
          businessName: r.business_name,
          category: cat,
          contactPerson: r.contact_person || 'Owner',
          phone: '9876543210',
          email: userData.user.email || 'partner@farm2u.com',
          address: r.business_location || 'Bengaluru, KA',
          gstNumber: r.tax_id || '29AAAAA0000A1Z5',
          deliveryLocation: r.business_location || 'Bengaluru, KA',
          preferredTime: '06:00 AM - 09:00 AM',
          monthlyBudget: '₹50,000 - ₹1,00,000',
          paymentTerms: 'Weekly Settlement (Net 7)',
          status: 'verified'
        };
      });
      return store;
    }
  } catch (e) {
    console.error('Supabase fetch B2B profiles failed, using fallback:', e);
  }
  return fallbackStore;
}

export async function syncSaveEnterpriseProfile(newProfile: B2BPartnerAccount): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) return false;

    const { data: existing } = await supabase
      .from('restaurants')
      .select('id')
      .eq('user_id', userData.user.id)
      .eq('business_type', newProfile.category)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from('restaurants')
        .update({
          business_name: newProfile.businessName,
          business_location: newProfile.address,
          contact_person: newProfile.contactPerson,
          tax_id: newProfile.gstNumber
        })
        .eq('id', existing.id);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('restaurants')
        .insert([{
          user_id: userData.user.id,
          business_name: newProfile.businessName,
          business_type: newProfile.category,
          business_location: newProfile.address,
          contact_person: newProfile.contactPerson,
          tax_id: newProfile.gstNumber
        }]);
      if (error) throw error;
    }
    return true;
  } catch (e) {
    console.error('Supabase save enterprise profile failed:', e);
    return false;
  }
}
