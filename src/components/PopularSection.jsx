import { Flame, ArrowDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import MenuCard from './MenuCard';

export default function PopularSection({ onSelectDish }) {
  const { menuItems, loading } = useStore();
  const popularItems = menuItems.filter((item) => item.is_popular);

  if (!loading && popularItems.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 bg-[#F5EFE6]/60 border-y border-[#E8DFD1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C83226] mb-1.5">
              <Flame className="w-4 h-4" />
              <span>Local Favourites</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1917]">
              Popular Items at Pappu&apos;s
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] mt-1">
              Student-favourite rolls, chilli-paratha combos, and kitchen specials — manageable from Admin.
            </p>
          </div>
          <a
            href="#menu"
            onClick={(e) => {
              e.preventDefault();
              document.querySelector('#menu')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C83226] hover:text-[#A5241A] shrink-0"
          >
            <span>See full menu</span>
            <ArrowDown className="w-4 h-4" />
          </a>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E8DFD1] bg-white overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EADBC8]/60" />
                <div className="p-4 space-y-3">
                  <div className="h-4 w-24 bg-[#F5EFE6] rounded" />
                  <div className="h-5 w-3/4 bg-[#F5EFE6] rounded" />
                  <div className="h-4 w-full bg-[#F5EFE6] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {popularItems.map((item) => (
              <MenuCard key={item.id} item={item} onSelectDish={onSelectDish} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
