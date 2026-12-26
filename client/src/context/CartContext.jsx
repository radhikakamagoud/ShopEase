import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const data = await api.getCart();
      setItems(data.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = useCallback(
    async (productId, quantity = 1, openDrawer = true) => {
      if (!isAuthenticated) {
        showToast('Please sign in to add items to your cart.', 'info');
        return false;
      }
      try {
        const data = await api.addToCart(productId, quantity);
        setItems(data.items || []);
        showToast('Added to cart', 'success');
        if (openDrawer) setDrawerOpen(true);
        return true;
      } catch (err) {
        showToast(err.message || 'Could not add item to cart', 'error');
        return false;
      }
    },
    [isAuthenticated, showToast]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      try {
        const data = await api.updateCartItem(productId, quantity);
        setItems(data.items || []);
      } catch (err) {
        showToast(err.message || 'Could not update quantity', 'error');
      }
    },
    [showToast]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      try {
        const data = await api.removeFromCart(productId);
        setItems(data.items || []);
        showToast('Removed from cart', 'info');
      } catch (err) {
        showToast(err.message || 'Could not remove item', 'error');
      }
    },
    [showToast]
  );

  const clearCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    try {
      await api.clearCart();
      setItems([]);
    } catch {
      setItems([]);
    }
  }, [isAuthenticated]);

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce(
      (sum, item) => sum + (item.product?.price || 0) * item.quantity,
      0
    );
    const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 99;
    const tax = Math.round(subtotal * 0.18);
    return {
      itemCount,
      subtotal,
      shipping,
      tax,
      total: subtotal + shipping + tax,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        drawerOpen,
        setDrawerOpen,
        summary,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
