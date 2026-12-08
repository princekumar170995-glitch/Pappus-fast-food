import { useState } from 'react';
import { Minus, Plus, Flame } from 'lucide-react';
import VegBadge from './VegBadge';
import DishImage from './DishImage';
import { useCart } from '../context/CartContext';

export default function MenuCard({ item, onSelectDish }) {
  const { addItem, updateQuantity, getItemQuantity } = useCart();

  const hasHalfFull = item.price_half != null || item.price_full != null;
  const defaultPortion =
    hasHalfFull && item.price_half != null
      ? 'half'
      : hasHalfFull && item.price_full != null
      ? 'full'
      : 'standard';

  const [selectedPortion, setSelectedPortion] = useState(defaultPortion);

  const activePrice =
    selectedPortion === 'half'
      ? item.price_half
      : selectedPortion === 'full'
      ? item.price_full
      : item.price_standard;

  const isUnpriced = Boolean(item.price_to_be_verified || activePrice == null);
  const qty = getItemQuantity(item.id, selectedPortion);
  const cartKey = `${item.id}__${selectedPortion}`;

  return (
    <article
      className={`group flex flex-col rounded-2xl border border-[#E8DFD1] bg-white overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        !item.is_available ? 'opacity-75' : ''
      }`}
    >
      {/* Image */}
      <button
        type="button"
        onClick={() => onSelectDish?.(item)}
        className="relative aspect-[4/3] w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C83226]"
      >
        <DishImage src={item.image_url} alt={item.name} className="w-full h-full" />

        {item.is_popular && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-0.5 text-[11px] font-bold text-[#92400E] shadow-2xs">
            <Flame className="w-3 h-3 text-[#D97706]" />
            Popular
          </span>
        )}

        {!item.is_available && (
          <div className="absolute inset-0 bg-stone-900/55 backdrop-blur-[1px] flex items-center justify-center">
            <span className="rounded-full bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-[#1C1917] shadow">
              Currently Unavailable
            </span>
          </div>
        )}
      </button>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <VegBadge dietType={item.diet_type} showLabel={true} />
          <span className="text-[11px] font-semibold text-[#78716C] bg-[#F5EFE6] px-2 py-0.5 rounded-md">
            {item.category}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectDish?.(item)}
          className="text-left focus:outline-none"
        >
          <h3 className="font-display text-lg font-bold text-[#1C1917] group-hover:text-[#C83226] transition-colors leading-snug">
            {item.name}
          </h3>
        </button>

        <p className="mt-1.5 text-sm text-[#57534E] line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        {item.serving_note && (
          <p className="mt-2 text-xs font-medium text-[#78716C]">{item.serving_note}</p>
        )}

        {/* Portion selector when Half/Full are configured */}
        {hasHalfFull && (
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Select portion">
            {item.price_half != null && (
              <button
                type="button"
                onClick={() => setSelectedPortion('half')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedPortion === 'half'
                    ? 'border-[#C83226] bg-[#FEF2F2] text-[#C83226]'
                    : 'border-[#E8DFD1] bg-[#FFFDF9] text-[#57534E] hover:border-[#D6D3D1]'
                }`}
              >
                Half • ₹{item.price_half}
              </button>
            )}
            {item.price_full != null && (
              <button
                type="button"
                onClick={() => setSelectedPortion('full')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedPortion === 'full'
                    ? 'border-[#C83226] bg-[#FEF2F2] text-[#C83226]'
                    : 'border-[#E8DFD1] bg-[#FFFDF9] text-[#57534E] hover:border-[#D6D3D1]'
                }`}
              >
                Full • ₹{item.price_full}
              </button>
            )}
          </div>
        )}

        {/* Footer: Price & Add Stepper */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#F5EFE6]">
          <div>
            {isUnpriced ? (
              <span className="inline-block text-xs font-bold text-[#B45309] bg-[#FEF3C7]/70 px-2.5 py-1 rounded-lg">
                Price to be confirmed
              </span>
            ) : (
              <div className="flex items-baseline gap-1">
                <span className="font-display text-xl font-extrabold text-[#1C1917] tabular-nums">
                  ₹{activePrice}
                </span>
                {selectedPortion !== 'standard' && (
                  <span className="text-xs font-medium text-[#78716C] capitalize">
                    ({selectedPortion})
                  </span>
                )}
              </div>
            )}
          </div>

          {!item.is_available ? (
            <span className="text-xs font-semibold text-[#78716C] px-3 py-2 rounded-xl bg-[#F5EFE6]">
              Unavailable
            </span>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={() => addItem(item, selectedPortion)}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#C83226] bg-[#FFF5F5] hover:bg-[#C83226] text-[#C83226] hover:text-white px-4 py-2 text-sm font-bold transition-all cursor-pointer min-h-[40px]"
            >
              <span>ADD</span>
              <Plus className="w-4 h-4" />
            </button>
          ) : (
            <div className="inline-flex items-center rounded-xl bg-[#C83226] text-white shadow-sm min-h-[40px]">
              <button
                type="button"
                onClick={() => updateQuantity(cartKey, -1)}
                className="px-2.5 py-2 hover:bg-[#A5241A] rounded-l-xl transition-colors cursor-pointer"
                aria-label={`Decrease quantity of ${item.name}`}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-2.5 text-sm font-bold tabular-nums min-w-[26px] text-center">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => updateQuantity(cartKey, 1)}
                className="px-2.5 py-2 hover:bg-[#A5241A] rounded-r-xl transition-colors cursor-pointer"
                aria-label={`Increase quantity of ${item.name}`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
