import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const data = await api.getWishlist();
      setItems(data.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isInWishlist = useCallback(
    (productId) => items.some((product) => product._id === productId),
    [items]
  );

  const toggleWishlist = useCallback(
    async (productId) => {
      if (!isAuthenticated) {
        showToast('Please sign in to save items to your wishlist.', 'info');
        return false;
      }
      try {
        const data = await api.toggleWishlist(productId);
        setItems(data.items || []);
        showToast(data.added ? 'Saved to wishlist' : 'Removed from wishlist', data.added ? 'success' : 'info');
        return true;
      } catch (err) {
        showToast(err.message || 'Could not update wishlist', 'error');
        return false;
      }
    },
    [isAuthenticated, showToast]
  );

  const removeFromWishlist = useCallback(
    async (productId) => {
      try {
        const data = await api.removeFromWishlist(productId);
        setItems(data.items || []);
        showToast('Removed from wishlist', 'info');
      } catch (err) {
        showToast(err.message || 'Could not remove item', 'error');
      }
    },
    [showToast]
  );

  return (
    <WishlistContext.Provider
      value={{
        items,
        loading,
        count: items.length,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
