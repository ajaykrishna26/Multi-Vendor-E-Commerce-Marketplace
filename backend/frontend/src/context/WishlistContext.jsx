import React, { createContext, useState, useEffect, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "./AuthContext";

export const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const { user } = useContext(AuthContext);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch wishlist on user login
  useEffect(() => {
    if (user) {
      setLoading(true);
      api.get("/wishlist")
        .then((res) => {
          setWishlist(res.data?.products || []);
        })
        .catch((err) => console.error("Error fetching wishlist:", err.message))
        .finally(() => setLoading(false));
    } else {
      setWishlist([]);
    }
  }, [user]);

  const toggleWishlist = async (product) => {
    if (!user) return alert("Please log in to add items to your wishlist");

    const productId = product._id;
    const isExist = wishlist.some(p => p._id === productId);

    let updatedProducts;
    if (isExist) {
      updatedProducts = wishlist.filter(p => p._id !== productId);
    } else {
      updatedProducts = [...wishlist, product];
    }

    // Pessimistically update the backend first or optimistically
    try {
      setWishlist(updatedProducts); // optimistic update
      await api.put("/wishlist", { products: updatedProducts.map(p => p._id) });
    } catch (err) {
      console.error("Failed to update wishlist:", err.message);
      // rollback
      if (isExist) {
        setWishlist([...updatedProducts, product]);
      } else {
        setWishlist(updatedProducts.filter(p => p._id !== productId));
      }
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, loading }}>
      {children}
    </WishlistContext.Provider>
  );
}
