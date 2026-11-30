import { createContext, useContext, useEffect, useState } from 'react';
import { getFinalPrice } from '../utils/helpers.js';

const CartContext = createContext();

// Cart is kept in React state AND saved in localStorage so it survives a refresh
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('electromartCart')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('electromartCart', JSON.stringify(items));
  }, [items]);

  const addToCart = (product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        const newQty = Math.min(existing.quantity + quantity, product.stock);
        return prev.map((i) => (i._id === product._id ? { ...i, quantity: newQty, stock: product.stock } : i));
      }
      return [
        ...prev,
        {
          _id: product._id,
          name: product.name,
          image: product.image,
          price: getFinalPrice(product),
          stock: product.stock,
          quantity: Math.min(quantity, product.stock),
        },
      ];
    });
  };

  const increaseQty = (id) =>
    setItems((prev) => prev.map((i) => (i._id === id && i.quantity < i.stock ? { ...i, quantity: i.quantity + 1 } : i)));

  const decreaseQty = (id) =>
    setItems((prev) => prev.map((i) => (i._id === id && i.quantity > 1 ? { ...i, quantity: i.quantity - 1 } : i)));

  const removeFromCart = (id) => setItems((prev) => prev.filter((i) => i._id !== id));
  const clearCart = () => setItems([]);

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, increaseQty, decreaseQty, removeFromCart, clearCart, cartCount, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
