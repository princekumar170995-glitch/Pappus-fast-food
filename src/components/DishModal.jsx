import { useEffect, useState } from 'react';
import { X, Plus, Check } from 'lucide-react';
import VegBadge from './VegBadge';
import DishImage from './DishImage';
import { useCart } from '../context/CartContext';

export default function DishModal({ dish, onClose }) {
  const { addItem } = useCart();
  const hasHalfFull = dish && (dish.price_half != null || dish.price_full != null);

  const [portion, setPortion] = useState('standard');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!dish) return;
    if (dish.price_half != null) setPortion('half');
    else if (dish.price_full != null) setPortion('full');
    else setPortion('standard');
    setAddedFeedback(false);
  }, [dish]);

  useEffect(() => {
    if (!dish) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dish, onClose]);

  if (!dish) return null;

  const activePrice =
    portion === 'half'
      ? dish.price_half
      : portion === 'full'
      ? dish.price_full
      : dish.price_standard;

  const isUnpriced = Boolean(dish.price_to_be_verified || activePrice == null);

  const handleAdd = () => {
    addItem(dish, portion);
    setAddedFeedback(true);
    setTimeout(() => {
      onClose();
    }, 350);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/10] w-full shrink-0">
          <DishImage src={dish.image_url} alt={dish.name} className="w-full h-full" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish details"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#1C1917] flex items-center justify-center shadow cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          <div className="flex items-center justify-between gap-2">
            <VegBadge dietType={dish.diet_type} showLabel={true} />
            <span className="text-xs font-semibold text-[#57534E] bg-[#F5EFE6] px-2.5 py-1 rounded-md">
              {dish.category}
            </span>
          </div>

          <div>
            <h3
              id="dish-modal-title"
              className="font-display text-2xl font-extrabold text-[#1C1917]"
            >
              {dish.name}
            </h3>
            <p className="mt-2 text-sm text-[#57534E] leading-relaxed">{dish.description}</p>
            {dish.serving_note && (
              <p className="mt-2 text-xs font-semibold text-[#78716C]">{dish.serving_note}</p>
            )}
          </div>

          {hasHalfFull && (
            <div className="space-y-2 pt-2 border-t border-[#E8DFD1]">
              <p className="text-xs font-bold uppercase tracking-wide text-[#44403C]">
                Choose Portion
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {dish.price_half != null && (
                  <button
                    type="button"
                    onClick={() => setPortion('half')}
                    className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      portion === 'half'
                        ? 'border-[#C83226] bg-[#FEF2F2]'
                        : 'border-[#E8DFD1] bg-white'
                    }`}
                  >
                    <span className="block text-xs font-semibold text-[#57534E]">Half Plate</span>
                    <span className="font-display text-lg font-extrabold text-[#1C1917] tabular-nums">
                      ₹{dish.price_half}
                    </span>
                  </button>
                )}
                {dish.price_full != null && (
                  <button
                    type="button"
                    onClick={() => setPortion('full')}
                    className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      portion === 'full'
                        ? 'border-[#C83226] bg-[#FEF2F2]'
                        : 'border-[#E8DFD1] bg-white'
                    }`}
                  >
                    <span className="block text-xs font-semibold text-[#57534E]">Full Plate</span>
                    <span className="font-display text-lg font-extrabold text-[#1C1917] tabular-nums">
                      ₹{dish.price_full}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 border-t border-[#E8DFD1] bg-white flex items-center justify-between gap-4">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#78716C]">
              {isUnpriced ? 'Status' : 'Item Price'}
            </span>
            <span className="font-display text-xl font-extrabold text-[#1C1917] tabular-nums">
              {isUnpriced ? 'To be confirmed' : `₹${activePrice}`}
            </span>
          </div>

          {!dish.is_available ? (
            <button
              type="button"
              disabled
              className="rounded-xl bg-[#E7E5E4] text-[#78716C] px-6 py-3 text-sm font-bold cursor-not-allowed"
            >
              Currently Unavailable
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C83226] hover:bg-[#A5241A] text-white px-6 py-3 text-sm font-bold shadow-sm transition-all cursor-pointer"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Cart</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Add to Pickup Cart</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
