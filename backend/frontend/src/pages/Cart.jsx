import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { CartContext } from "../context/CartContext";

export default function Cart() {
  const { cart, updateQuantity, removeFromCart } = useContext(CartContext);
  const navigate = useNavigate();

  const subtotal = cart.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);
  const shipping = subtotal > 0 ? 9.99 : 0;
  const total = subtotal + shipping;

  const handleCheckout = () => {
    navigate("/checkout");
  };

  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <h2 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "30px" }}>Shopping Cart</h2>

        {cart.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: "center", padding: "60px 20px" }}>
            <div style={{ fontSize: "4rem", marginBottom: "20px" }}>🛒</div>
            <h3>Your Cart is Empty</h3>
            <p style={{ color: "var(--text-secondary)", marginBottom: "30px" }}>
              Looks like you haven't added anything to your cart yet.
            </p>
            <Link to="/" className="btn-primary" style={{ display: "inline-block", width: "auto" }}>
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items-list">
              {cart.map((item) => {
                if (!item.product) return null;
                const mainImage = item.product.images && item.product.images.length > 0 ? item.product.images[0].url : "";
                const placeholderImg = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80";

                return (
                  <div key={item.product._id} className="cart-item glass-panel">
                    <img
                      src={mainImage || placeholderImg}
                      alt={item.product.name}
                      className="cart-item-img"
                    />

                    <div className="cart-item-details">
                      <h3 className="cart-item-title">
                        <Link to={`/product/${item.product._id}`}>{item.product.name}</Link>
                      </h3>
                      {item.product.store && (
                        <div className="cart-item-vendor">Store: 🏪 {item.product.store.name}</div>
                      )}
                      <div className="cart-item-price">${item.product.price?.toFixed(2)}</div>
                    </div>

                    <div className="cart-item-qty">
                      <button
                        className="qty-btn"
                        onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                      >
                        -
                      </button>
                      <span style={{ fontWeight: "600" }}>{item.quantity}</span>
                      <button
                        className="qty-btn"
                        onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                      >
                        +
                      </button>
                    </div>

                    <div style={{ textAlign: "right", minWidth: "100px" }}>
                      <div style={{ fontWeight: "700", color: "#fff", marginBottom: "8px" }}>
                        ${((item.product.price || 0) * item.quantity).toFixed(2)}
                      </div>
                      <button
                        onClick={() => removeFromCart(item.product._id)}
                        className="btn-danger"
                        style={{ padding: "4px 8px", fontSize: "0.75rem", background: "transparent", border: "1px solid var(--danger-color)", color: "var(--danger-color)" }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="cart-summary-card glass-panel">
              <h3 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "20px" }}>Order Summary</h3>
              
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>

              <div className="summary-row">
                <span>Shipping</span>
                <span>${shipping.toFixed(2)}</span>
              </div>

              <div className="summary-row total">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>

              <button className="btn-primary" style={{ marginTop: "20px" }} onClick={handleCheckout}>
                Proceed to Checkout &rarr;
              </button>

              <div style={{ textAlign: "center", marginTop: "16px" }}>
                <Link to="/" style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
