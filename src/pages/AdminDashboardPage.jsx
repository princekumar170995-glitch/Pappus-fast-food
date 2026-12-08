import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Utensils,
  Store,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Upload,
  CheckCircle2,
  XCircle,
  Loader2,
  Flame,
  ExternalLink,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { ADMIN_CATEGORIES } from '../data/seedData';
import BrandLogo from '../components/BrandLogo';
import VegBadge from '../components/VegBadge';
import DishImage from '../components/DishImage';

const EMPTY_DISH_FORM = {
  name: '',
  category: 'Chowmein',
  diet_type: 'veg',
  description: '',
  price_standard: '',
  price_half: '',
  price_full: '',
  serving_note: '',
  price_to_be_verified: false,
  is_popular: false,
  is_available: true,
  image_url: '',
  sort_order: 0,
};

export default function AdminDashboardPage() {
  const { user, isAdmin, adminProfile, adminsList, loading: authLoading, signOut } = useAuth();
  const {
    business,
    menuItems,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    updateBusinessSettings,
    uploadDishImage,
  } = useStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState(null);

  // Dish modal form state
  const [dishModalOpen, setDishModalOpen] = useState(false);
  const [editingDishId, setEditingDishId] = useState(null);
  const [dishForm, setDishForm] = useState(EMPTY_DISH_FORM);
  const [savingDish, setSavingDish] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [menuFilter, setMenuFilter] = useState('All');

  // Business form state
  const [businessForm, setBusinessForm] = useState(business);
  const [savingBusiness, setSavingBusiness] = useState(false);

  useEffect(() => {
    setBusinessForm(business);
  }, [business]);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const stats = useMemo(() => {
    const total = menuItems.length;
    const available = menuItems.filter((i) => i.is_available).length;
    const unavailable = total - available;
    const popular = menuItems.filter((i) => i.is_popular).length;

    const byCategory = ADMIN_CATEGORIES.map((cat) => {
      const catItems = menuItems.filter((i) => i.category === cat);
      return {
        category: cat,
        total: catItems.length,
        available: catItems.filter((i) => i.is_available).length,
      };
    });

    return { total, available, unavailable, popular, byCategory };
  }, [menuItems]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFDF9]">
        <Loader2 className="w-8 h-8 animate-spin text-[#C83226]" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const openAddDish = () => {
    setEditingDishId(null);
    setDishForm({ ...EMPTY_DISH_FORM, sort_order: menuItems.length + 1 });
    setDishModalOpen(true);
  };

  const openEditDish = (item) => {
    setEditingDishId(item.id);
    setDishForm({
      name: item.name || '',
      category: item.category || 'Chowmein',
      diet_type: item.diet_type || 'veg',
      description: item.description || '',
      price_standard: item.price_standard ?? '',
      price_half: item.price_half ?? '',
      price_full: item.price_full ?? '',
      serving_note: item.serving_note || '',
      price_to_be_verified: Boolean(item.price_to_be_verified),
      is_popular: Boolean(item.is_popular),
      is_available: Boolean(item.is_available),
      image_url: item.image_url || '',
      sort_order: item.sort_order ?? 0,
    });
    setDishModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const publicUrl = await uploadDishImage(file);
      setDishForm((prev) => ({ ...prev, image_url: publicUrl }));
      showToast('success', 'Dish image uploaded to Supabase Storage.');
    } catch (err) {
      showToast('error', err.message || 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveDish = async (e) => {
    e.preventDefault();
    setSavingDish(true);
    const parseIntOrNull = (val) =>
      val === '' || val === null || val === undefined ? null : Math.max(0, parseInt(val, 10));

    const payload = {
      name: dishForm.name.trim(),
      category: dishForm.category,
      diet_type: dishForm.diet_type,
      description: dishForm.description.trim(),
      price_standard: parseIntOrNull(dishForm.price_standard),
      price_half: parseIntOrNull(dishForm.price_half),
      price_full: parseIntOrNull(dishForm.price_full),
      serving_note: dishForm.serving_note.trim(),
      price_to_be_verified: Boolean(dishForm.price_to_be_verified),
      is_popular: Boolean(dishForm.is_popular),
      is_available: Boolean(dishForm.is_available),
      image_url: dishForm.image_url.trim(),
      sort_order: parseInt(dishForm.sort_order, 10) || 0,
    };

    try {
      if (editingDishId) {
        await updateMenuItem(editingDishId, payload);
        showToast('success', `Updated "${payload.name}".`);
      } else {
        await createMenuItem(payload);
        showToast('success', `Added "${payload.name}" to the menu.`);
      }
      setDishModalOpen(false);
    } catch (err) {
      showToast('error', err.message || 'Could not save dish.');
    } finally {
      setSavingDish(false);
    }
  };

  const handleDeleteDish = async (item) => {
    if (!window.confirm(`Delete "${item.name}" from the menu? This cannot be undone.`)) return;
    try {
      await deleteMenuItem(item.id);
      showToast('success', `Deleted "${item.name}".`);
    } catch (err) {
      showToast('error', err.message || 'Failed to delete dish.');
    }
  };

  const handleToggleField = async (item, field) => {
    try {
      await updateMenuItem(item.id, { [field]: !item[field] });
      showToast('success', `Updated "${item.name}".`);
    } catch (err) {
      showToast('error', err.message || 'Update failed.');
    }
  };

  const handleSaveBusiness = async (e) => {
    e.preventDefault();
    setSavingBusiness(true);
    try {
      await updateBusinessSettings({
        business_name: businessForm.business_name,
        tagline: businessForm.tagline,
        years_active: businessForm.years_active,
        address: businessForm.address,
        landmark: businessForm.landmark,
        phone: businessForm.phone,
        whatsapp_number: businessForm.whatsapp_number,
        opening_hours: businessForm.opening_hours,
        maps_url: businessForm.maps_url,
        maps_embed_url: businessForm.maps_embed_url,
        hero_headline: businessForm.hero_headline,
        hero_subtext: businessForm.hero_subtext,
      });
      showToast('success', 'Business information updated on live storefront.');
    } catch (err) {
      showToast('error', err.message || 'Failed to save business settings.');
    } finally {
      setSavingBusiness(false);
    }
  };

  const visibleMenuItems =
    menuFilter === 'All'
      ? menuItems
      : menuItems.filter((item) => item.category === menuFilter);

  return (
    <div className="min-h-screen bg-[#F5EFE6]/50 text-[#1C1917]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#E8DFD1] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <span className="hidden sm:inline-block rounded-lg bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E]">
              Admin Dashboard
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-xs text-[#57534E]">
              <span>{user.email}</span>
              {adminProfile?.role_label && (
                <span className="rounded-md bg-[#F5EFE6] px-2 py-0.5 font-bold text-[#1C1917]">
                  {adminProfile.role_label}
                </span>
              )}
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8DFD1] px-3 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F5EFE6]"
            >
              <span>View Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C1917] text-white px-3.5 py-2 text-xs font-semibold hover:bg-stone-800 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border shadow-lg px-4 py-3 flex items-center gap-2.5 text-sm font-semibold bg-white border-[#E8DFD1]">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />
          ) : (
            <XCircle className="w-5 h-5 text-[#B91C1C] shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#E8DFD1] pb-4">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'menu', label: 'Menu Management', icon: Utensils },
            { id: 'business', label: 'Business Information', icon: Store },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#C83226] text-white shadow-sm'
                    : 'bg-white border border-[#E8DFD1] text-[#44403C] hover:bg-[#F5EFE6]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-[#E8DFD1] bg-white p-5">
                <span className="text-xs font-bold uppercase tracking-wide text-[#78716C]">
                  Total Menu Items
                </span>
                <p className="font-display text-3xl font-extrabold mt-2 tabular-nums">
                  {stats.total}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8DFD1] bg-white p-5">
                <span className="text-xs font-bold uppercase tracking-wide text-[#15803D]">
                  Available Items
                </span>
                <p className="font-display text-3xl font-extrabold mt-2 text-[#15803D] tabular-nums">
                  {stats.available}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8DFD1] bg-white p-5">
                <span className="text-xs font-bold uppercase tracking-wide text-[#B91C1C]">
                  Unavailable Items
                </span>
                <p className="font-display text-3xl font-extrabold mt-2 text-[#B91C1C] tabular-nums">
                  {stats.unavailable}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8DFD1] bg-white p-5">
                <span className="text-xs font-bold uppercase tracking-wide text-[#D97706]">
                  Popular Highlights
                </span>
                <p className="font-display text-3xl font-extrabold mt-2 text-[#D97706] tabular-nums">
                  {stats.popular}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8DFD1] bg-white p-6">
              <h2 className="font-display text-lg font-extrabold mb-4">Category Overview</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {stats.byCategory.map((cat) => (
                  <div
                    key={cat.category}
                    className="rounded-xl border border-[#E8DFD1] bg-[#FFFDF9] p-4"
                  >
                    <p className="font-display font-bold text-sm text-[#1C1917]">{cat.category}</p>
                    <p className="text-2xl font-extrabold text-[#C83226] mt-1 tabular-nums">
                      {cat.total}
                    </p>
                    <p className="text-xs text-[#57534E] mt-0.5">
                      {cat.available} available
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8DFD1] bg-white p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-display text-lg font-extrabold">
                    Authorized Administrators
                  </h2>
                  <p className="text-xs text-[#57534E]">
                    Both the Business Owner and Website Developer have independent credentials via
                    Supabase Auth and full menu/business permissions.
                  </p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {adminsList.map((admin) => (
                  <div
                    key={admin.email}
                    className="rounded-xl border border-[#E8DFD1] bg-[#FFFDF9] px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1C1917] truncate">
                        {admin.display_name || admin.email}
                      </p>
                      <p className="text-xs text-[#57534E] truncate">{admin.email}</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-bold text-[#92400E]">
                      {admin.role_label || 'Administrator'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MENU MANAGEMENT TAB */}
        {activeTab === 'menu' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {['All', ...ADMIN_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMenuFilter(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                      menuFilter === cat
                        ? 'bg-[#1C1917] text-white'
                        : 'bg-white border border-[#E8DFD1] text-[#57534E]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={openAddDish}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C83226] hover:bg-[#A5241A] text-white px-4 py-2.5 text-sm font-bold shadow-sm cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Food Item</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleMenuItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E8DFD1] bg-white overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[16/10]">
                    <DishImage
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full"
                      showStockTag={false}
                    />
                    <div className="absolute top-2.5 right-2.5 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleField(item, 'is_popular')}
                        title="Toggle Popular highlight"
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold shadow cursor-pointer flex items-center gap-1 ${
                          item.is_popular
                            ? 'bg-[#FEF3C7] text-[#92400E]'
                            : 'bg-white/90 text-[#57534E]'
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5" />
                        <span>{item.is_popular ? 'Popular' : 'Set Popular'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <VegBadge dietType={item.diet_type} showLabel={true} />
                      <span className="text-xs font-semibold text-[#78716C] bg-[#F5EFE6] px-2 py-0.5 rounded">
                        {item.category}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-lg text-[#1C1917]">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#57534E] line-clamp-2 mt-1">
                        {item.description}
                      </p>
                    </div>

                    <div className="text-xs font-semibold text-[#1C1917] space-y-0.5 tabular-nums">
                      {item.price_to_be_verified ? (
                        <span className="text-[#B45309]">Price to be confirmed</span>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {item.price_standard != null && (
                            <span className="bg-[#F5EFE6] px-2 py-0.5 rounded">
                              Standard: ₹{item.price_standard}
                            </span>
                          )}
                          {item.price_half != null && (
                            <span className="bg-[#F5EFE6] px-2 py-0.5 rounded">
                              Half: ₹{item.price_half}
                            </span>
                          )}
                          {item.price_full != null && (
                            <span className="bg-[#F5EFE6] px-2 py-0.5 rounded">
                              Full: ₹{item.price_full}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-auto pt-3 border-t border-[#F5EFE6] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleField(item, 'is_available')}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                          item.is_available
                            ? 'bg-green-50 text-[#15803D] border border-green-200'
                            : 'bg-red-50 text-[#B91C1C] border border-red-200'
                        }`}
                      >
                        {item.is_available ? 'Available' : 'Unavailable'}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditDish(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E8DFD1] px-2.5 py-1.5 text-xs font-semibold hover:bg-[#F5EFE6] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDish(item)}
                          aria-label={`Delete ${item.name}`}
                          className="inline-flex items-center rounded-lg border border-red-200 text-[#B91C1C] px-2 py-1.5 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BUSINESS MANAGEMENT TAB */}
        {activeTab === 'business' && (
          <form
            onSubmit={handleSaveBusiness}
            className="rounded-3xl border border-[#E8DFD1] bg-white p-6 sm:p-8 max-w-3xl space-y-5"
          >
            <div>
              <h2 className="font-display text-xl font-extrabold">Business &amp; Contact Settings</h2>
              <p className="text-sm text-[#57534E] mt-1">
                Updates reflect immediately on the customer website (including WhatsApp ordering
                number, opening hours, and map links).
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#44403C] mb-1">
                  Business Name
                </label>
                <input
                  type="text"
                  required
                  value={businessForm.business_name || ''}
                  onChange={(e) =>
                    setBusinessForm((p) => ({ ...p, business_name: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E8DFD1] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#44403C] mb-1">
                  Years Active Badge
                </label>
                <input
                  type="text"
                  value={businessForm.years_active || ''}
                  onChange={(e) =>
                    setBusinessForm((p) => ({ ...p, years_active: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E8DFD1] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#44403C] mb-1">
                  Contact Phone Number
                </label>
                <input
                  type="text"
                  value={businessForm.phone || ''}
                  onChange={(e) => setBusinessForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full rounded-xl border border-[#E8DFD1] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#44403C] mb-1">
                  WhatsApp Ordering Number (with country code, e.g. 919876543210)
                </label>
                <input
                  type="text"
                  required
                  value={businessForm.whatsapp_number || ''}
                  onChange={(e) =>
                    setBusinessForm((p) => ({ ...p, whatsapp_number: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E8DFD1] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#44403C] mb-1">Opening Hours</label>
              <input
                type="text"
                value={businessForm.opening_hours || ''}
                onChange={(e) =>
                  setBusinessForm((p) => ({ ...p, opening_hours: e.target.value }))
                }
                placeholder="e.g. Daily: 11:00 AM – 10:30 PM"
                className="w-full rounded-xl border border-[#E8DFD1] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#44403C] mb-1">Full Address</label>
              <input
                type="text"
                required
                value={businessForm.address || ''}
                onChange={(e) => setBusinessForm((p) => ({ ...p, address: e.target.value }))}
                className="w-full rounded-xl border border-[#E8DFD1] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#44403C] mb-1">
                Google Maps Directions Link
              </label>
              <input
                type="url"
                value={businessForm.maps_url || ''}
                onChange={(e) => setBusinessForm((p) => ({ ...p, maps_url: e.target.value }))}
                className="w-full rounded-xl border border-[#E8DFD1] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#44403C] mb-1">
                Google Maps Embed URL (for map iframe)
              </label>
              <input
                type="url"
                value={businessForm.maps_embed_url || ''}
                onChange={(e) => setBusinessForm((p) => ({ ...p, maps_embed_url: e.target.value }))}
                className="w-full rounded-xl border border-[#E8DFD1] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#44403C] mb-1">Hero Headline</label>
              <input
                type="text"
                value={businessForm.hero_headline || ''}
                onChange={(e) =>
                  setBusinessForm((p) => ({ ...p, hero_headline: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E8DFD1] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#44403C] mb-1">
                Hero Introduction Text
              </label>
              <textarea
                rows={3}
                value={businessForm.hero_subtext || ''}
                onChange={(e) =>
                  setBusinessForm((p) => ({ ...p, hero_subtext: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E8DFD1] px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingBusiness}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C83226] hover:bg-[#A5241A] disabled:opacity-60 text-white px-6 py-3 text-sm font-bold cursor-pointer"
            >
              {savingBusiness && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Save Business Information</span>
            </button>
          </form>
        )}
      </div>

      {/* ADD / EDIT DISH MODAL */}
      {dishModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setDishModalOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-white border border-[#E8DFD1] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E8DFD1] flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">
                {editingDishId ? 'Edit Food Item' : 'Add New Food Item'}
              </h3>
              <button
                type="button"
                onClick={() => setDishModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F5EFE6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDish} className="p-6 overflow-y-auto space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Dish Name *</label>
                  <input
                    type="text"
                    required
                    value={dishForm.name}
                    onChange={(e) => setDishForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Chicken Chowmein"
                    className="w-full rounded-xl border border-[#E8DFD1] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Category *</label>
                  <select
                    value={dishForm.category}
                    onChange={(e) => setDishForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full rounded-xl border border-[#E8DFD1] px-3 py-2 text-sm bg-white"
                  >
                    {ADMIN_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Dietary Type *</label>
                  <select
                    value={dishForm.diet_type}
                    onChange={(e) => setDishForm((p) => ({ ...p, diet_type: e.target.value }))}
                    className="w-full rounded-xl border border-[#E8DFD1] px-3 py-2 text-sm bg-white"
                  >
                    <option value="veg">Veg</option>
                    <option value="non-veg">Non-Veg</option>
                    <option value="egg">Egg</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Serving Note</label>
                  <input
                    type="text"
                    value={dishForm.serving_note}
                    onChange={(e) => setDishForm((p) => ({ ...p, serving_note: e.target.value }))}
                    placeholder="e.g. 2 Egg Rolls per order"
                    className="w-full rounded-xl border border-[#E8DFD1] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={dishForm.description}
                  onChange={(e) => setDishForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full rounded-xl border border-[#E8DFD1] px-3 py-2 text-sm"
                />
              </div>

              {/* Pricing */}
              <div className="rounded-2xl border border-[#E8DFD1] bg-[#FFFDF9] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#44403C]">
                    Pricing (₹) — Leave blank if using Half/Full
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dishForm.price_to_be_verified}
                      onChange={(e) =>
                        setDishForm((p) => ({ ...p, price_to_be_verified: e.target.checked }))
                      }
                    />
                    <span>Price to be verified</span>
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Standard (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={dishForm.price_standard}
                      onChange={(e) =>
                        setDishForm((p) => ({ ...p, price_standard: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#E8DFD1] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Half Plate (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={dishForm.price_half}
                      onChange={(e) => setDishForm((p) => ({ ...p, price_half: e.target.value }))}
                      className="w-full rounded-xl border border-[#E8DFD1] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Full Plate (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={dishForm.price_full}
                      onChange={(e) => setDishForm((p) => ({ ...p, price_full: e.target.value }))}
                      className="w-full rounded-xl border border-[#E8DFD1] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Image Upload / URL */}
              <div className="space-y-2">
                <label className="block text-xs font-bold">Dish Photograph (Upload or URL)</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={dishForm.image_url}
                    onChange={(e) => setDishForm((p) => ({ ...p, image_url: e.target.value }))}
                    placeholder="https://..."
                    className="flex-1 rounded-xl border border-[#E8DFD1] px-3 py-2 text-sm"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E8DFD1] bg-[#F5EFE6] hover:bg-[#EADBC8] px-3.5 py-2 text-xs font-bold cursor-pointer shrink-0">
                    {uploadingImage ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>{uploadingImage ? 'Uploading…' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dishForm.is_available}
                    onChange={(e) =>
                      setDishForm((p) => ({ ...p, is_available: e.target.checked }))
                    }
                  />
                  <span>Item Available</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dishForm.is_popular}
                    onChange={(e) => setDishForm((p) => ({ ...p, is_popular: e.target.checked }))}
                  />
                  <span>Show in Popular Items</span>
                </label>
              </div>

              <div className="pt-3 border-t border-[#E8DFD1] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDishModalOpen(false)}
                  className="rounded-xl border border-[#E8DFD1] px-4 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingDish}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C83226] hover:bg-[#A5241A] disabled:opacity-60 text-white px-5 py-2.5 text-sm font-bold cursor-pointer"
                >
                  {savingDish && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingDishId ? 'Save Changes' : 'Add Item'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
