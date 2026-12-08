import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { DEFAULT_BUSINESS_SETTINGS, DEFAULT_MENU_ITEMS } from '../data/seedData';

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
      // Keep default seed data visible with clear error banner + Retry button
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
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file to persist changes.'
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
