import { useMemo, useState } from 'react';
import { Search, X, RefreshCw, AlertTriangle, UtensilsCrossed } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MENU_CATEGORIES } from '../data/seedData';
import MenuCard from './MenuCard';
import VegBadge from './VegBadge';

const MENU_SEGMENTS = [
  { id: 'veg', title: 'Veg', subtitle: 'Pure vegetarian noodles, biryani, rolls & manchurian' },
  { id: 'non-veg', title: 'Non-Veg', subtitle: 'Chilli-paratha combos, chicken biryani, chowmein & manchurian' },
  { id: 'egg', title: 'Egg', subtitle: 'Classic egg rolls & wok-tossed egg chowmein' },
];

const DIET_FILTERS = [
  { id: 'all', label: 'All Items' },
  { id: 'veg', label: 'Veg Only', badge: 'veg' },
  { id: 'non-veg', label: 'Non-Veg', badge: 'non-veg' },
  { id: 'egg', label: 'Egg', badge: 'egg' },
];

export default function MenuSection({ onSelectDish }) {
  const { menuItems, loading, error, refetch } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDiet, setSelectedDiet] = useState('all');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesDiet = selectedDiet === 'all' || item.diet_type === selectedDiet;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesDiet && matchesSearch;
    });
  }, [menuItems, selectedCategory, selectedDiet, searchQuery]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedDiet('all');
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'All' || selectedDiet !== 'all';

  return (
    <section id="menu" className="py-14 sm:py-20 bg-[#FFFDF9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C83226]">
              Explore Our Kitchen
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1C1917] mt-1">
              Full Food Menu
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] mt-1.5 max-w-2xl">
              Filter by Veg, Non-Veg, Egg, or dish category. Add items to build your pickup
              request on WhatsApp.
            </p>
          </div>
          <div className="text-xs font-medium text-[#78716C]">
            Showing <span className="font-bold text-[#1C1917]">{filteredItems.length}</span> of{' '}
            <span className="font-bold text-[#1C1917]">{menuItems.length}</span> dishes
          </div>
        </div>

        {/* Error banner (non-blocking fallback notice) */}
        {error && (
          <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm text-amber-900">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Could not refresh live menu from database.</p>
                <p className="text-xs text-amber-800">{error} Showing starter menu items.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={refetch}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-900 text-white px-3.5 py-2 text-xs font-bold hover:bg-amber-800 cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Search + Diet Filter Bar */}
        <div className="sticky top-[73px] z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E8DFD1]/70 mb-6 space-y-3">
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chowmein, egg roll, paratha, biryani..."
                aria-label="Search food items"
                className="w-full rounded-xl border border-[#E8DFD1] bg-white pl-10 pr-9 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#C83226] focus:outline-none focus:ring-2 focus:ring-[#C83226]/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Veg / Non-Veg / Egg Pills */}
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Dietary filter">
              {DIET_FILTERS.map((df) => {
                const active = selectedDiet === df.id;
                return (
                  <button
                    key={df.id}
                    type="button"
                    onClick={() => setSelectedDiet(df.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? 'border-[#1C1917] bg-[#1C1917] text-white shadow-xs'
                        : 'border-[#E8DFD1] bg-white text-[#44403C] hover:bg-[#F5EFE6]'
                    }`}
                  >
                    {df.badge && <VegBadge dietType={df.badge} />}
                    <span>{df.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Horizontal Category Pills */}
          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            role="tablist"
            aria-label="Menu categories"
          >
            {MENU_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#C83226] text-white shadow-sm shadow-[#C83226]/20'
                      : 'bg-[#F5EFE6] text-[#57534E] hover:bg-[#EADBC8] hover:text-[#1C1917]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E8DFD1] bg-white overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EADBC8]/60" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-28 bg-[#F5EFE6] rounded" />
                  <div className="h-5 w-2/3 bg-[#F5EFE6] rounded" />
                  <div className="h-4 w-full bg-[#F5EFE6] rounded" />
                  <div className="h-9 w-24 bg-[#F5EFE6] rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          /* Friendly Empty State */
          <div className="rounded-3xl border border-dashed border-[#D6D3D1] bg-[#F5EFE6]/40 py-14 px-6 text-center max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-white border border-[#E8DFD1] flex items-center justify-center mx-auto mb-4 text-[#C83226]">
              <UtensilsCrossed className="w-7 h-7" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#1C1917]">
              No matching dishes found
            </h3>
            <p className="text-sm text-[#57534E] mt-1.5">
              {searchQuery
                ? `Nothing matched "${searchQuery}" under the active filters.`
                : 'Try switching categories or clearing your dietary filter.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C83226] text-white px-5 py-2.5 text-sm font-bold hover:bg-[#A5241A] cursor-pointer"
              >
                Reset all filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-12">
            {MENU_SEGMENTS.map((segment) => {
              const segmentItems = filteredItems.filter(
                (item) => item.diet_type === segment.id
              );
              if (segmentItems.length === 0) return null;

              return (
                <div key={segment.id} className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E8DFD1]">
                    <div className="flex items-center gap-2.5">
                      <VegBadge dietType={segment.id} />
                      <h3 className="font-display text-2xl font-extrabold text-[#1C1917]">
                        {segment.title}
                      </h3>
                      <span className="rounded-full bg-[#F5EFE6] px-2.5 py-0.5 text-xs font-bold text-[#57534E] tabular-nums">
                        {segmentItems.length}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#78716C]">{segment.subtitle}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {segmentItems.map((item) => (
                      <MenuCard key={item.id} item={item} onSelectDish={onSelectDish} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
