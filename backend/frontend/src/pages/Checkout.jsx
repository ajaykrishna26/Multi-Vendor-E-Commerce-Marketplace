import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { CartContext } from "../context/CartContext";
import api from "../services/api";

export default function Checkout() {
  const { cart, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [zip, setZip] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [cardDetails, setCardDetails] = useState({ number: "", expiry: "", cvv: "" });
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);
  const shipping = subtotal > 0 ? 9.99 : 0;
  const total = subtotal + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return setError("Your cart is empty");

    if (paymentMethod === "card") {
      setShowPaymentModal(true);
    } else {
      processOrder("Pending");
    }
  };

  const processOrder = async (paymentStatus) => {
    setError("");
    setLoading(true);

    try {
      const orderItems = cart.map((item) => ({
        product: item.product._id,
        quantity: item.quantity
      }));

      await api.post("/orders", {
        items: orderItems,
        total,
        shippingAddress: { address, city, zip, phone },
        paymentMethod,
        paymentStatus,
        transactionId: paymentStatus === "Paid" ? `txn_${Date.now()}` : null
      });

      setSuccess("Order placed successfully! Thank you for your purchase.");
      clearCart();

      setTimeout(() => {
        navigate("/orders");
      }, 2500);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setPaymentProcessing(true);
    
    // Simulate payment processing delay
    setTimeout(() => {
      setPaymentProcessing(false);
      setShowPaymentModal(false);
      processOrder("Paid");
    }, 2000);
  };

  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <h2 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "30px" }}>Checkout</h2>

        {error && <div className="alert-banner alert-error">⚠️ {error}</div>}
        {success && <div className="alert-banner alert-success">✅ {success}</div>}

        <div className="cart-layout">
          <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: "30px" }}>
            <h3 style={{ marginBottom: "20px" }}>Shipping Details</h3>
            
            <div className="form-group">
              <label htmlFor="address">Address</label>
              <input
                type="text"
                id="address"
                className="form-input"
                placeholder="123 Main St"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              <div className="form-group">
                <label htmlFor="city">City</label>
                <input
                  type="text"
                  id="city"
                  className="form-input"
                  placeholder="New York"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="zip">ZIP / Postal Code</label>
                <input
                  type="text"
                  id="zip"
                  className="form-input"
                  placeholder="10001"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="text"
                id="phone"
                className="form-input"
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="payment">Payment Method</label>
              <select
                id="payment"
                className="form-input"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                style={{ background: "var(--bg-primary)", color: "var(--text-primary)" }}
              >
                <option value="cod">Cash on Delivery (COD)</option>
                <option value="card">Credit/Debit Card (Mock)</option>
              </select>
            </div>

            <button type="submit" className="btn-primary" style={{ marginTop: "10px" }} disabled={loading || cart.length === 0}>
              {loading ? "Placing Order..." : `Place Order ($${total.toFixed(2)})`}
            </button>
          </form>

          <div className="cart-summary-card glass-panel">
            <h3 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "20px" }}>Order Items</h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px", maxHeight: "300px", overflowY: "auto" }}>
              {cart.map((item) => (
                <div key={item.product?._id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                  <span style={{ color: "var(--text-secondary)" }}>
                    {item.product?.name} x {item.quantity}
                  </span>
                  <span style={{ fontWeight: "600" }}>
                    ${((item.product?.price || 0) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "16px" }}>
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
            </div>
          </div>
        </div>

        {/* Payment Modal Overlay */}
        {showPaymentModal && (
          <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
            <div className="glass-panel" style={{ width: "100%", maxWidth: "400px", padding: "30px", background: "var(--bg-secondary)" }}>
              <h3 style={{ marginBottom: "20px", textAlign: "center" }}>Secure Payment</h3>
              
              <form onSubmit={handlePaymentSubmit}>
                <div className="form-group">
                  <label>Card Number</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="0000 0000 0000 0000" 
                    value={cardDetails.number}
                    onChange={(e) => setCardDetails({...cardDetails, number: e.target.value})}
                    required
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                  <div className="form-group">
                    <label>Expiry (MM/YY)</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="12/25" 
                      value={cardDetails.expiry}
                      onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>CVV</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="123" 
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})}
                      required
                    />
                  </div>
                </div>
                
                <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                  <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowPaymentModal(false)} disabled={paymentProcessing}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={paymentProcessing}>
                    {paymentProcessing ? "Processing..." : `Pay $${total.toFixed(2)}`}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
