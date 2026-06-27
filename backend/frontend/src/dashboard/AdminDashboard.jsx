import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchDashboardData = () => {
    setLoading(true);
    Promise.all([
      api.get("/admin/dashboard"),
      api.get("/products")
    ])
      .then(([dbRes, prodRes]) => {
        setData(dbRes.data);
        setProducts(prodRes.data || []);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load dashboard metrics.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    setError("");
    setSuccess("");
    try {
      await api.put("/admin/user-role", { userId, role: newRole });
      setSuccess("User role updated successfully!");
      // Update local state
      setData(prev => ({
        ...prev,
        users: prev.users.map(u => u._id === userId ? { ...u, role: newRole } : u)
      }));
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to update user role.");
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/products/${productId}`);
      setSuccess("Product deleted successfully!");
      setProducts(prev => prev.filter(p => p._id !== productId));
      setData(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          stats: {
            ...prev.stats,
            products: Math.max(0, (prev.stats?.products || 1) - 1)
          }
        };
      });
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to delete product.");
    }
  };

  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <h2 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "30px" }}>Admin Dashboard</h2>

        {error && <div className="alert-banner alert-error">⚠️ {error}</div>}
        {success && <div className="alert-banner alert-success">✅ {success}</div>}

        {loading ? (
          <div style={{ textAlign: "center", padding: "40px" }}>Loading dashboard...</div>
        ) : (
          <>
            {/* Stats Overview */}
            <div className="stats-grid">
              <div className="glass-panel stat-card">
                <div className="stat-val">{data?.stats?.users || 0}</div>
                <div className="stat-label">Total Users</div>
              </div>
              <div className="glass-panel stat-card">
                <div className="stat-val">{data?.stats?.products || 0}</div>
                <div className="stat-label">Total Products</div>
              </div>
              <div className="glass-panel stat-card">
                <div className="stat-val">{data?.stats?.stores || 0}</div>
                <div className="stat-label">Total Stores</div>
              </div>
              <div className="glass-panel stat-card">
                <div className="stat-val">{data?.stats?.orders || 0}</div>
                <div className="stat-label">Total Orders</div>
              </div>
              <div className="glass-panel stat-card">
                <div className="stat-val">${data?.stats?.revenue?.toFixed(2) || "0.00"}</div>
                <div className="stat-label">Platform Sales</div>
              </div>
            </div>

            {/* Users List */}
            <div className="glass-panel" style={{ padding: "30px" }}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "15px" }}>Manage Registered Users</h3>
              <p style={{ color: "var(--text-secondary)", marginBottom: "20px", fontSize: "0.9rem" }}>
                Alter permission levels and roles (Admin, Vendor, Customer) for marketplace users.
              </p>

              <div className="table-wrapper">
                <table className="premium-table">
                  <thead>
                    <tr>
                      <th>User ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Current Role</th>
                      <th>Change Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.users?.map((userItem) => (
                      <tr key={userItem._id}>
                        <td style={{ fontFamily: "monospace", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                          #{userItem._id}
                        </td>
                        <td>{userItem.name}</td>
                        <td>{userItem.email}</td>
                        <td>
                          <span 
                            className="product-stock"
                            style={{ 
                              background: userItem.role === "admin" ? "rgba(168, 85, 247, 0.15)" : userItem.role === "vendor" ? "rgba(99, 102, 241, 0.15)" : "rgba(255, 255, 255, 0.05)",
                              color: userItem.role === "admin" ? "#d8b4fe" : userItem.role === "vendor" ? "#a5b4fc" : "var(--text-secondary)"
                            }}
                          >
                            {userItem.role}
                          </span>
                        </td>
                        <td>
                          <select
                            className="form-input"
                            value={userItem.role}
                            onChange={(e) => handleRoleChange(userItem._id, e.target.value)}
                            style={{ 
                              padding: "6px 12px", 
                              fontSize: "0.85rem", 
                              maxWidth: "150px",
                              background: "var(--bg-primary)",
                              color: "var(--text-primary)"
                            }}
                          >
                            <option value="customer">customer</option>
                            <option value="vendor">vendor</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Products List */}
            <div className="glass-panel" style={{ padding: "30px", marginTop: "30px" }}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "15px" }}>Manage Marketplace Products</h3>
              <p style={{ color: "var(--text-secondary)", marginBottom: "20px", fontSize: "0.9rem" }}>
                Monitor and remove any listed product from the marketplace.
              </p>

              {products.length === 0 ? (
                <div style={{ textAlign: "center", padding: "20px", color: "var(--text-secondary)" }}>
                  No products listed on the platform.
                </div>
              ) : (
                <div className="table-wrapper">
                  <table className="premium-table">
                    <thead>
                      <tr>
                        <th>Image</th>
                        <th>Product Name</th>
                        <th>Store</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => {
                        const mainImage = p.images && p.images.length > 0 ? p.images[0].url : "";
                        const placeholderImg = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80";

                        return (
                          <tr key={p._id}>
                            <td>
                              <img
                                src={mainImage || placeholderImg}
                                alt={p.name}
                                style={{ width: "50px", height: "50px", borderRadius: "6px", objectFit: "cover" }}
                              />
                            </td>
                            <td style={{ fontWeight: "600" }}>{p.name}</td>
                            <td>🏪 {p.store?.name || p.store || "Independent Store"}</td>
                            <td>${p.price?.toFixed(2)}</td>
                            <td>
                              <span className={`product-stock ${p.stock > 0 ? "stock-in" : "stock-out"}`}>
                                {p.stock > 0 ? `${p.stock} units` : "Out of stock"}
                              </span>
                            </td>
                            <td>
                              <button
                                className="btn-danger"
                                style={{ padding: "6px 12px", fontSize: "0.85rem" }}
                                onClick={() => handleDeleteProduct(p._id)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
