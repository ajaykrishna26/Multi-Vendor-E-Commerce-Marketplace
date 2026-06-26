import React, { createContext, useState, useEffect, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "./AuthContext";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const { user } = useContext(AuthContext);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setLoading(true);
      api.get("/cart")
        .then((res) => {
          setCart(res.data?.items || []);
        })
        .catch((err) => console.error("Error fetching cart:", err.message))
        .finally(() => setLoading(false));
    } else {
      setCart([]);
    }
  }, [user]);

  const updateCartBackend = async (newItems) => {
    try {
      await api.put("/cart", { items: newItems.map(item => ({ product: item.product._id, quantity: item.quantity })) });
    } catch (err) {
      console.error("Failed to sync cart to backend:", err.message);
    }
  };

  const addToCart = (product, quantity = 1) => {
    if (!user) return alert("Please log in to add items to your cart");

    const existingItemIndex = cart.findIndex(item => item.product?._id === product._id);
    let updatedCart = [...cart];

    if (existingItemIndex > -1) {
      updatedCart[existingItemIndex].quantity += quantity;
    } else {
      updatedCart.push({ product, quantity });
    }

    setCart(updatedCart);
    updateCartBackend(updatedCart);
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const updatedCart = cart.map(item => {
      if (item.product?._id === productId) {
        return { ...item, quantity };
      }
      return item;
    });
    setCart(updatedCart);
    updateCartBackend(updatedCart);
  };

  const removeFromCart = (productId) => {
    const updatedCart = cart.filter(item => item.product?._id !== productId);
    setCart(updatedCart);
    updateCartBackend(updatedCart);
  };

  const clearCart = () => {
    setCart([]);
  };

  return (
    <CartContext.Provider value={{ cart, setCart, addToCart, updateQuantity, removeFromCart, clearCart, loading }}>
      {children}
    </CartContext.Provider>
  );
}
