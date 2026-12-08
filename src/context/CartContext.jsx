import { createContext, useContext, useMemo, useState } from 'react';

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
