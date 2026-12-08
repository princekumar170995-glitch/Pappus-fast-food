import { useState } from 'react';
import { Utensils } from 'lucide-react';

export default function DishImage({
  src,
  alt,
  className = '',
  showStockTag = true,
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#F5EFE6] to-[#EADBC8] text-[#78716C] ${className}`}
      >
        <Utensils className="w-8 h-8 mb-1.5 text-[#C83226]/60" />
        <span className="text-xs font-medium px-3 text-center">
          Dish photo pending
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F5EFE6] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {showStockTag && (
        <span
          title="Representative stock photograph — replaceable anytime via Admin Dashboard"
          className="absolute bottom-2 left-2 rounded-md bg-black/60 backdrop-blur-xs px-2 py-0.5 text-[10px] font-medium text-white/90"
        >
          Representative photo
        </span>
      )}
    </div>
  );
}
