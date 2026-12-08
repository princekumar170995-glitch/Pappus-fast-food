import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  supabase,
  isSupabaseConfigured,
  getPasswordRecoveryRedirectUrl,
  inspectAuthCallbackInUrl,
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_MENU_ITEMS,
} from './services';

// ============================================================================
// 1. STORE CONTEXT (Menu & Business Info from Supabase with fallback)
// ============================================================================

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [business, setBusiness] = useState(DEFAULT_BUSINESS_SETTINGS);
  const [menuItems, setMenuItems] = useState(DEFAULT_MENU_ITEMS);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState(null);
  const [dataSource, setDataSource] = useState(isSupabaseConfigured ? 'supabase' : 'default');

  const fetchStoreData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setBusiness(DEFAULT_BUSINESS_SETTINGS);
      setMenuItems(DEFAULT_MENU_ITEMS);
      setDataSource('default');
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [businessRes, menuRes] = await Promise.all([
        supabase.from('business_settings').select('*').eq('id', 1).maybeSingle(),
        supabase
          .from('menu_items')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true }),
      ]);

      if (businessRes.error) throw businessRes.error;
      if (menuRes.error) throw menuRes.error;

      setBusiness(businessRes.data || DEFAULT_BUSINESS_SETTINGS);
      setMenuItems(menuRes.data && menuRes.data.length > 0 ? menuRes.data : []);
      setDataSource('supabase');
    } catch (err) {
      console.error('Failed to load Supabase store data:', err);
      setError(err.message || 'Unable to load menu from Supabase.');
      setBusiness(DEFAULT_BUSINESS_SETTINGS);
      setMenuItems(DEFAULT_MENU_ITEMS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStoreData();
  }, [fetchStoreData]);

  const ensureSupabaseReady = () => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env.local file to persist changes.'
      );
    }
  };

  const createMenuItem = async (payload) => {
    ensureSupabaseReady();
    const { data, error: insertError } = await supabase
      .from('menu_items')
      .insert([payload])
      .select()
      .single();
    if (insertError) throw insertError;
    setMenuItems((prev) => [...prev, data]);
    return data;
  };

  const updateMenuItem = async (id, payload) => {
    ensureSupabaseReady();
    const { data, error: updateError } = await supabase
      .from('menu_items')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (updateError) throw updateError;
    setMenuItems((prev) => prev.map((item) => (item.id === id ? data : item)));
    return data;
  };

  const deleteMenuItem = async (id) => {
    ensureSupabaseReady();
    const { error: deleteError } = await supabase.from('menu_items').delete().eq('id', id);
    if (deleteError) throw deleteError;
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateBusinessSettings = async (payload) => {
    ensureSupabaseReady();
    const { data, error: upsertError } = await supabase
      .from('business_settings')
      .upsert({ id: 1, ...payload })
      .select()
      .single();
    if (upsertError) throw upsertError;
    setBusiness(data);
    return data;
  };

  const uploadDishImage = async (file) => {
    ensureSupabaseReady();
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const safeName = file.name
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-')
      .slice(0, 40);
    const filePath = `dishes/${Date.now()}-${safeName}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('dish-images')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage.from('dish-images').getPublicUrl(filePath);
    return urlData.publicUrl;
  };

  return (
    <StoreContext.Provider
      value={{
        business,
        menuItems,
        loading,
        error,
        dataSource,
        isSupabaseConfigured,
        refetch: fetchStoreData,
        createMenuItem,
        updateMenuItem,
        deleteMenuItem,
        updateBusinessSettings,
        uploadDishImage,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

// ============================================================================
// 2. AUTH CONTEXT (Two-Admin Auth, Role Check & Password Recovery)
// ============================================================================

const AuthContext = createContext(null);
const INITIAL_URL_CALLBACK = inspectAuthCallbackInUrl();

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminProfile, setAdminProfile] = useState(null);
  const [adminsList, setAdminsList] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [authError, setAuthError] = useState(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(
    INITIAL_URL_CALLBACK.isRecovery
  );
  const [recoveryError, setRecoveryError] = useState(
    INITIAL_URL_CALLBACK.errorDescription || ''
  );

  const verifyAdminRole = useCallback(async (currentSession) => {
    if (!currentSession?.user?.email || !supabase) {
      setIsAdmin(false);
      setAdminProfile(null);
      setAdminsList([]);
      return false;
    }

    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('email, display_name, role_label, created_at')
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Admin verification error:', error);
        setIsAdmin(false);
        setAdminProfile(null);
        setAdminsList([]);
        return false;
      }

      const currentEmail = currentSession.user.email.toLowerCase();
      const matched = (data || []).find(
        (row) => row.email?.toLowerCase() === currentEmail
      );
      const allowed = Boolean(matched);
      setIsAdmin(allowed);
      setAdminProfile(matched || null);
      setAdminsList(allowed ? data || [] : []);
      return allowed;
    } catch {
      setIsAdmin(false);
      setAdminProfile(null);
      setAdminsList([]);
      return false;
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return;
      setSession(newSession);

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
        setRecoveryError('');
      }

      if (newSession) {
        await verifyAdminRole(newSession);
      } else {
        setIsAdmin(false);
        setAdminProfile(null);
        setAdminsList([]);
      }
      if (mounted) setLoading(false);
    });

    supabase.auth.getSession().then(async ({ data, error }) => {
      if (!mounted) return;
      if (error) {
        setRecoveryError((prev) => prev || error.message);
      }
      const currentSession = data?.session || null;
      setSession(currentSession);
      if (currentSession) {
        await verifyAdminRole(currentSession);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [verifyAdminRole]);

  const signIn = async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Supabase is not configured. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local first.'
      );
    }
    setAuthError(null);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
      throw error;
    }
    const allowed = await verifyAdminRole(data.session);
    if (!allowed) {
      await supabase.auth.signOut();
      const msg =
        'This account is authenticated, but not authorized in public.admin_users. Add your email to admin_users in Supabase SQL Editor.';
      setAuthError(msg);
      throw new Error(msg);
    }
    return data;
  };

  const requestPasswordReset = async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Supabase is not configured. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local first.'
      );
    }
    const redirectTo = getPasswordRecoveryRedirectUrl();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (error) throw error;
    return { redirectTo };
  };

  const updatePassword = async (newPassword) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
    setIsPasswordRecovery(false);
    setRecoveryError('');
    if (data?.user) {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session) {
        setSession(sessionData.session);
        await verifyAdminRole(sessionData.session);
      }
    }
    return data;
  };

  const clearRecoveryState = () => {
    setIsPasswordRecovery(false);
    setRecoveryError('');
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setIsAdmin(false);
    setAdminProfile(null);
    setAdminsList([]);
    setIsPasswordRecovery(false);
    setRecoveryError('');
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user || null,
        isAdmin,
        adminProfile,
        adminsList,
        loading,
        authError,
        isPasswordRecovery,
        recoveryError,
        initialCallbackActive:
          INITIAL_URL_CALLBACK.isRecovery ||
          INITIAL_URL_CALLBACK.hasAccessToken ||
          INITIAL_URL_CALLBACK.hasAuthCode,
        isSupabaseConfigured,
        signIn,
        signOut,
        requestPasswordReset,
        updatePassword,
        clearRecoveryState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

// ============================================================================
// 3. CART CONTEXT (WhatsApp Pickup Order State)
// ============================================================================

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [pickupNote, setPickupNote] = useState('');

  const addItem = (dish, portion = 'standard') => {
    const key = `${dish.id}__${portion}`;
    const resolvedPrice =
      portion === 'half'
        ? dish.price_half
        : portion === 'full'
        ? dish.price_full
        : dish.price_standard;

    setItems((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key ? { ...entry, quantity: entry.quantity + 1 } : entry
        );
      }
      return [
        ...prev,
        {
          key,
          dishId: dish.id,
          name: dish.name,
          dietType: dish.diet_type,
          portion,
          price: resolvedPrice,
          priceToBeVerified: Boolean(dish.price_to_be_verified || resolvedPrice == null),
          imageUrl: dish.image_url,
          quantity: 1,
        },
      ];
    });
  };

  const updateQuantity = (key, delta) => {
    setItems((prev) =>
      prev
        .map((entry) =>
          entry.key === key ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((entry) => entry.key !== key));
  };

  const clearCart = () => setItems([]);

  const getItemQuantity = (dishId, portion = 'standard') => {
    const found = items.find((entry) => entry.key === `${dishId}__${portion}`);
    return found ? found.quantity : 0;
  };

  const getDishTotalQuantity = (dishId) =>
    items
      .filter((entry) => entry.dishId === dishId)
      .reduce((sum, entry) => sum + entry.quantity, 0);

  const summary = useMemo(() => {
    let totalItems = 0;
    let confirmedSubtotal = 0;
    let hasUnpricedItems = false;

    for (const item of items) {
      totalItems += item.quantity;
      if (item.priceToBeVerified || item.price == null) {
        hasUnpricedItems = true;
      } else {
        confirmedSubtotal += item.price * item.quantity;
      }
    }

    return { totalItems, confirmedSubtotal, hasUnpricedItems };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        setIsCartOpen,
        customerName,
        setCustomerName,
        pickupNote,
        setPickupNote,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        getItemQuantity,
        getDishTotalQuantity,
        ...summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
