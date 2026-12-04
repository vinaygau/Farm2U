import { createClient } from '@supabase/supabase-js';
import type { User } from '@supabase/supabase-js';
import type { B2BPartnerAccount } from './components/business/B2BRegistrationModal';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const hasValidCredentials = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseAnonKey !== 'placeholder-anon-key-replace-with-yours' &&
  /^https:\/\//i.test(supabaseUrl)
);

export const supabase = hasValidCredentials
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        flowType: 'pkce',
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    })
  : null;

if (!supabase) {
  console.warn('Supabase auth is disabled: configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY for this build.');
}

export function getAuthRedirectUrl(path = '/') {
  return new URL(path, window.location.origin).toString();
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

export async function syncGetAuthUser(authUser: User): Promise<NonNullable<SupabaseAuthResult['user']>> {
  const email = authUser.email || '';
  let name = authUser.user_metadata?.first_name
    ? `${authUser.user_metadata.first_name} ${authUser.user_metadata.last_name || ''}`.trim()
    : email.split('@')[0] || 'Farm2U User';
  name = name.charAt(0).toUpperCase() + name.slice(1);
  let role: NonNullable<SupabaseAuthResult['user']>['role'] = 'customer';

  if (supabase) {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('first_name,last_name,role')
        .eq('id', authUser.id)
        .maybeSingle();

      if (!error && profile) {
        name = `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || name;
        if (['customer', 'farmer', 'restaurant', 'delivery', 'admin'].includes(profile.role)) {
          role = profile.role as typeof role;
        }
      }
    } catch (error) {
      console.warn('Could not load the user profile; using the authenticated account details.', error);
    }
  }

  return { name, email, role };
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

    if (authData?.user) return { success: true, user: await syncGetAuthUser(authData.user) };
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
        emailRedirectTo: getAuthRedirectUrl('/'),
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
  try {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: getAuthRedirectUrl('/') }
    });
    return error ? { success: false, error: error.message } : { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Could not resend the confirmation email.' };
  }
}

export async function syncRequestPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Password recovery is unavailable because Supabase is not configured.' };
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: getAuthRedirectUrl('/?auth=reset')
    });
    return error ? { success: false, error: error.message } : { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Could not send a password recovery email.' };
  }
}

export async function syncUpdatePassword(password: string): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Password reset is unavailable because Supabase is not configured.' };
  try {
    const { error } = await supabase.auth.updateUser({ password });
    return error ? { success: false, error: error.message } : { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Could not update the password.' };
  }
}

export async function syncSignOut(): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Authentication is not configured on this deployment.' };
  try {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    return error ? { success: false, error: error.message } : { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Could not sign out.' };
  }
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

