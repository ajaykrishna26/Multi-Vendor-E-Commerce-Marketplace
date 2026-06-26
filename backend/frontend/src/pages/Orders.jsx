import React, { useEffect, useState, useContext } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

export default function Orders() {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api.get("/orders")
      .then((res) => {
        setOrders(res.data || []);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to fetch order history.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <h2 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "10px" }}>
          {user?.role === "vendor" ? "Store Order Sales" : "My Order History"}
        </h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: "30px" }}>
          {user?.role === "vendor" 
            ? "Track purchases made by customers for your store products" 
            : "Review details, totals, and dates of your platform purchases"}
        </p>

        {error && <div className="alert-banner alert-error">⚠️ {error}</div>}

        {loading ? (
          <div style={{ textAlign: "center", padding: "40px" }}>Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: "center", padding: "60px 20px" }}>
            <div style={{ fontSize: "4rem", marginBottom: "20px" }}>📦</div>
            <h3>No Orders Found</h3>
            <p style={{ color: "var(--text-secondary)" }}>
              {user?.role === "vendor" 
                ? "No customer has ordered your products yet." 
                : "You haven't placed any orders yet."}
            </p>
          </div>
        ) : (
          <div className="table-wrapper glass-panel" style={{ padding: "20px" }}>
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  {user?.role !== "customer" && <th>Customer</th>}
                  <th>Items Ordered</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td style={{ fontFamily: "monospace", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                      #{order._id}
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    {user?.role !== "customer" && (
                      <td>
                        {order.user?.name || "Customer"} <br />
                        <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                          {order.user?.email}
                        </span>
                      </td>
                    )}
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                        {order.items?.map((item, idx) => (
                          <span key={idx} style={{ fontSize: "0.9rem" }}>
                            • {item.product?.name || "Product"} (x{item.quantity})
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ fontWeight: "700", color: "#fff" }}>
                      ${order.total?.toFixed(2)}
                    </td>
                    <td>
                      <span className="product-stock stock-in">
                        Processing
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
