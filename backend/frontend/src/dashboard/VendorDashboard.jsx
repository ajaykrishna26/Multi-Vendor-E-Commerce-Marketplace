import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import { CategoryContext } from "../context/CategoryContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

export default function VendorDashboard() {
  const { user } = useContext(AuthContext);
  const [store, setStore] = useState(null);
  const [storeName, setStoreName] = useState("");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const { selectedCategory, setSelectedCategory } = useContext(CategoryContext);
  const [orders, setOrders] = useState([]);


  // Loading & UI States
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("products"); // products, add, orders
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Add Product Form State
  const [prodName, setProdName] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodStock, setProdStock] = useState("");
  const [prodCategory, setProdCategory] = useState("");
  const [prodImage, setProdImage] = useState(null);

  // Edit Product Mode State
  const [editProduct, setEditProduct] = useState(null); // holds product object when editing

  // Payout Settings State
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [routingNumber, setRoutingNumber] = useState("");

  // Fetch Vendor Setup Data
  const fetchVendorData = async () => {
    try {
      setLoading(true);
      setError("");
      
      // 1. Fetch the authenticated vendor's own store
      let vendorStore = null;
      try {
        const storeRes = await api.get("/stores/my");
        vendorStore = storeRes.data;
      } catch (storeErr) {
        if (storeErr.response?.status !== 404) throw storeErr;
      }

      if (vendorStore) {
        setStore(vendorStore);
        if (vendorStore.payoutDetails) {
          setBankName(vendorStore.payoutDetails.bankName || "");
          setAccountNumber(vendorStore.payoutDetails.accountNumber || "");
          setRoutingNumber(vendorStore.payoutDetails.routingNumber || "");
        }
        
        // 2. Fetch products and filter by vendor's store
        const productsRes = await api.get(`/products/store/${vendorStore._id}`);
        setProducts(productsRes.data || []);

        // 3. Fetch sales orders
        const ordersRes = await api.get("/orders");
        setOrders(ordersRes.data || []);
      } else {
        setStore(null);
        setProducts([]);
        setOrders([]);
      }

      // Fetch categories from backend
      try {
        const catRes = await api.get("/categories");
        setCategories(catRes.data);
      } catch (catErr) {
        console.error("Error loading categories:", catErr.message);
      }      
    } catch (err) {
      console.error(err);
      setError("Failed to load vendor dashboard details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchVendorData();
    }
  }, [user]);

  // Create Store Handler
  const handleCreateStore = async (e) => {
    e.preventDefault();
    if (!storeName.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/stores", { name: storeName });
      setStore(res.data);
      setSuccess("Store registered successfully!");
      await fetchVendorData();
    } catch (err) {
      console.error(err);
      setError("Failed to register store.");
    } finally {
      setLoading(false);
    }
  };

  // Add Product Handler
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!store) {
      setError('You must register a store before adding products.');
      setLoading(false);
      return;
    }
    setError("");
    setSuccess("");
    
    if (!prodName || !prodPrice || !prodStock) {
      return setError("Please fill in all required fields.");
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", prodName);
      formData.append("description", prodDesc);
      formData.append("price", prodPrice);
      formData.append("stock", prodStock);
      formData.append("store", store._id);
      if (prodCategory) formData.append("category", prodCategory);
      if (prodImage) formData.append("image", prodImage);

      await api.post("/products", formData);

      setSuccess("Product created successfully!");
      
      // Reset Form
      setProdName("");
      setProdDesc("");
      setProdPrice("");
      setProdStock("");
      setProdCategory("");
      setProdImage(null);
      
      setActiveTab("products");
      await fetchVendorData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.response?.data?.message || "Failed to create product.");
    } finally {
      setLoading(false);
    }
  };

  // Edit Product Save Handler
  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!editProduct) return;
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", editProduct.name);
      formData.append("description", editProduct.description || "");
      formData.append("price", editProduct.price);
      formData.append("stock", editProduct.stock);
      if (prodImage) formData.append("image", prodImage);

      await api.put(`/products/${editProduct._id}`, formData);
      setSuccess("Product updated successfully!");
      setEditProduct(null);
      setProdImage(null);
      await fetchVendorData();
    } catch (err) {
      console.error(err);
      setError("Failed to update product.");
    } finally {
      setLoading(false);
    }
  };

  // Delete Product Handler
  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await api.delete(`/products/${productId}`);
      setSuccess("Product deleted successfully!");
      setProducts(prev => prev.filter(p => p._id !== productId));
      await fetchVendorData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to delete product.");
    } finally {
      setLoading(false);
    }
  };

  if (loading && !store) {
    return (
      <div className="app-container">
        <Navbar />
        <main className="main-content" style={{ textAlign: "center", padding: "100px 0" }}>
          <div>Loading vendor dashboard...</div>
        </main>
        <Footer />
      </div>
    );
  }

  // 1. Setup Store Step (if no store registered)
  if (!store) {
    return (
      <div className="app-container">
        <Navbar />
        <main className="main-content" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
          <div className="auth-card glass-panel" style={{ maxWidth: "500px", padding: "40px" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "700", marginBottom: "12px", textAlign: "center" }}>
              Register Your Vendor Store
            </h2>
            <p style={{ color: "var(--text-secondary)", marginBottom: "24px", textAlign: "center", fontSize: "0.95rem" }}>
              Before listing products, you need to register a public store name for your vendor profile.
            </p>

            {error && <div className="alert-banner alert-error">⚠️ {error}</div>}

            <form onSubmit={handleCreateStore}>
              <div className="form-group">
                <label htmlFor="storeName">Store Name</label>
                <input
                  type="text"
                  id="storeName"
                  className="form-input"
                  placeholder="e.g. Apex Electronics, Retro Threads"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary">
                Create Store
              </button>
            </form>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
          <div>
            <span style={{ fontSize: "0.85rem", textTransform: "uppercase", color: "var(--accent-color)", fontWeight: "600" }}>
              Vendor Panel
            </span>
            <h2 style={{ fontSize: "2rem", fontWeight: "700" }}>🏪 {store.name}</h2>
            <div style={{ marginTop: "8px", fontSize: "1.1rem", fontWeight: "600", color: "var(--success-color, #10b981)" }}>
              Wallet Balance: ${store.accountBalance?.toFixed(2) || "0.00"}
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button 
              className={`btn-secondary ${activeTab === "products" && !editProduct ? "active" : ""}`} 
              onClick={() => { setActiveTab("products"); setEditProduct(null); }}
              style={{ background: activeTab === "products" && !editProduct ? "rgba(99, 102, 241, 0.15)" : "transparent" }}
            >
              My Products
            </button>
            <button 
              className={`btn-secondary ${activeTab === "add" && !editProduct ? "active" : ""}`} 
              onClick={() => { setActiveTab("add"); setEditProduct(null); }}
              style={{ background: activeTab === "add" && !editProduct ? "rgba(99, 102, 241, 0.15)" : "transparent" }}
            >
              + Add Product
            </button>
            <button 
              className={`btn-secondary ${activeTab === "orders" && !editProduct ? "active" : ""}`} 
              onClick={() => { setActiveTab("orders"); setEditProduct(null); }}
              style={{ background: activeTab === "orders" && !editProduct ? "rgba(99, 102, 241, 0.15)" : "transparent" }}
            >
              Sales Orders {orders.length > 0 && <span className="badge" style={{ background: "var(--accent-color)", color: "#fff", marginLeft: "6px", padding: "1px 6px", borderRadius: "10px", fontSize: "0.75rem" }}>{orders.length}</span>}
            </button>
            <button 
              className={`btn-secondary ${activeTab === "payout" && !editProduct ? "active" : ""}`} 
              onClick={() => { setActiveTab("payout"); setEditProduct(null); }}
              style={{ background: activeTab === "payout" && !editProduct ? "rgba(99, 102, 241, 0.15)" : "transparent" }}
            >
              Payout Settings
            </button>
          </div>
        </div>

        {error && <div className="alert-banner alert-error">⚠️ {error}</div>}
        {success && <div className="alert-banner alert-success">✅ {success}</div>}

        {/* --- EDIT PRODUCT FORM (Overrides Tabs) --- */}
        {editProduct ? (
          <div className="glass-panel" style={{ padding: "30px", maxWidth: "600px", margin: "0 auto" }}>
            <h3 style={{ marginBottom: "20px" }}>Edit Product Details</h3>
            <form onSubmit={handleUpdateProduct}>
              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={editProduct.name}
                  onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="form-input"
                  rows="4"
                  value={editProduct.description || ""}
                  onChange={(e) => setEditProduct({ ...editProduct, description: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                <div className="form-group">
                  <label>Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={editProduct.price}
                    onChange={(e) => setEditProduct({ ...editProduct, price: parseFloat(e.target.value) })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Stock Level</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editProduct.stock}
                    onChange={(e) => setEditProduct({ ...editProduct, stock: parseInt(e.target.value) })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Update Product Image File</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-input"
                  onChange={(e) => setProdImage(e.target.files[0])}
                />
                <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                  Leave empty to keep existing product image.
                </span>
              </div>

              <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
                <button type="submit" className="btn-primary" style={{ flexGrow: 1 }}>
                  Save Updates
                </button>
                <button type="button" className="btn-secondary" onClick={() => setEditProduct(null)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        ) : (
          <React.Fragment>
          {/* --- TAB 1: MY PRODUCTS LIST --- */}
            {activeTab === "products" && (
              <div className="glass-panel" style={{ padding: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                  <div>
                    <h3 style={{ fontSize: "1.05rem", fontWeight: "700", margin: 0 }}>Manage Listings</h3>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.76rem", marginTop: "3px" }}>
                      {products.length} product{products.length !== 1 ? "s" : ""} listed
                    </p>
                  </div>
                  <button
                    className="btn-primary"
                    style={{ width: "auto", padding: "8px 14px", fontSize: "0.78rem" }}
                    onClick={() => { setActiveTab("add"); setEditProduct(null); }}
                  >
                    + Add Product
                  </button>
                </div>
                {products.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-secondary)" }}>
                    <div style={{ fontSize: "3.5rem", marginBottom: "16px" }}>📦</div>
                    <h4 style={{ fontSize: "1.1rem", marginBottom: "8px", color: "var(--text-primary)" }}>No listings yet</h4>
                    <p style={{ marginBottom: "24px" }}>Start selling by adding your first product to the marketplace.</p>
                    <button
                      className="btn-primary"
                      style={{ width: "auto", padding: "12px 28px" }}
                      onClick={() => { setActiveTab("add"); setEditProduct(null); }}
                    >
                      + List First Product
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))", gap: "10px" }}>
                    {products.map((p) => {
                      const mainImage = p.images && p.images.length > 0 ? p.images[0].url : "";
                      const placeholderImg = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80";
                      const categoryName = p.category?.name || (typeof p.category === "string" ? "" : "General");

                      return (
                        <div
                          key={p._id}
                          style={{
                            background: "rgba(255,255,255,0.04)",
                            border: "1px solid rgba(255,255,255,0.08)",
                            borderRadius: "7px",
                            overflow: "hidden",
                            transition: "transform 0.2s, box-shadow 0.2s",
                            display: "flex",
                            flexDirection: "column"
                          }}
                          onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 30px rgba(0,0,0,0.3)"; }}
                          onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
                        >
                          {/* Product Image */}
                          <div style={{ position: "relative", height: "88px", overflow: "hidden" }}>
                            <img
                              src={mainImage || placeholderImg}
                              alt={p.name}
                              style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                            <span
                              className={`product-stock ${p.stock > 0 ? "stock-in" : "stock-out"}`}
                              style={{ position: "absolute", top: "6px", right: "6px", fontSize: "0.6rem" }}
                            >
                              {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
                            </span>
                            {categoryName && (
                              <span style={{
                                position: "absolute", top: "6px", left: "6px",
                                background: "rgba(99,102,241,0.85)", color: "#fff",
                                padding: "2px 6px", borderRadius: "20px", fontSize: "0.58rem", fontWeight: "600"
                              }}>
                                {categoryName}
                              </span>
                            )}
                          </div>

                          {/* Product Info */}
                          <div style={{ padding: "9px", flexGrow: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
                            <h4 style={{ fontSize: "0.82rem", fontWeight: "700", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {p.name}
                            </h4>
                            {p.description && (
                              <p style={{ color: "var(--text-secondary)", fontSize: "0.68rem", margin: 0, lineHeight: "1.25",
                                overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                                {p.description}
                              </p>
                            )}
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "auto", paddingTop: "4px" }}>
                              <div>
                                <div style={{ fontSize: "0.88rem", fontWeight: "800", color: "var(--accent-color)" }}>
                                  ${p.price?.toFixed(2)}
                                </div>
                                <div style={{ fontSize: "0.58rem", color: "var(--text-secondary)" }}>
                                  Est. revenue: ${((p.price || 0) * (p.stock || 0)).toFixed(2)}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div style={{ display: "flex", gap: "6px", padding: "8px 9px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                            <button
                              className="btn-secondary"
                              style={{ flex: 1, padding: "6px 0", fontSize: "0.68rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }}
                              onClick={() => setEditProduct(p)}
                            >
                              ✏️ Edit
                            </button>
                            <button
                              className="btn-danger"
                              style={{ flex: 1, padding: "6px 0", fontSize: "0.68rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }}
                              onClick={() => handleDeleteProduct(p._id)}
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            {/* --- TAB 2: ADD PRODUCT FORM --- */}
            {activeTab === "add" && (
              <div className="glass-panel" style={{ padding: "30px", maxWidth: "600px", margin: "0 auto" }}>
                <h3 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "20px" }}>List New Product</h3>
                <form onSubmit={handleAddProduct}>
                  <div className="form-group">
                    <label htmlFor="prodName">Product Name *</label>
                    <input
                      type="text"
                      id="prodName"
                      className="form-input"
                      placeholder="e.g. iPhone 15 Pro, Mechanical Keyboard"
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="prodDesc">Description</label>
                    <textarea
                      id="prodDesc"
                      className="form-input"
                      placeholder="Detail features, color, specifications..."
                      rows="4"
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                    <div className="form-group">
                      <label htmlFor="prodPrice">Price ($) *</label>
                      <input
                        type="number"
                        step="0.01"
                        id="prodPrice"
                        className="form-input"
                        placeholder="99.99"
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="prodStock">Initial Stock *</label>
                      <input
                        type="number"
                        id="prodStock"
                        className="form-input"
                        placeholder="25"
                        value={prodStock}
                        onChange={(e) => setProdStock(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="prodCategory">Category</label>
                    <select
                      id="prodCategory"
                      className="form-input"
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      style={{ background: "var(--bg-primary)", color: "var(--text-primary)" }}
                    >
                      <option value="" style={{ color: "black", background: "white" }}>-- Select Category --</option>
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id} style={{ color: "black", background: "white" }}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="prodImage">Product Image File</label>
                    <input
                      type="file"
                      accept="image/*"
                      id="prodImage"
                      className="form-input"
                      onChange={(e) => setProdImage(e.target.files[0])}
                    />
                    <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                      Supports JPEG, PNG, WEBP. Uploads to local store fallback or Cloudinary.
                    </span>
                  </div>

                  <button type="submit" className="btn-primary" style={{ marginTop: "10px" }}>
                    Publish Listing
                  </button>
                </form>
              </div>
            )}

            {/* --- TAB 3: STORE SALES ORDERS --- */}
            {activeTab === "orders" && (
              <div className="glass-panel" style={{ padding: "30px" }}>
                <h3 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "20px" }}>Store Sales History</h3>
                
                {orders.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px", color: "var(--text-secondary)" }}>
                    No customer orders have been placed for your store products yet.
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table className="premium-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Date</th>
                          <th>Customer</th>
                          <th>Items Purchased</th>
                          <th>My Store Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((o) => (
                          <tr key={o._id}>
                            <td style={{ fontFamily: "monospace", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                              #{o._id}
                            </td>
                            <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                            <td>
                              {o.user?.name || "Customer"} <br />
                              <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{o.user?.email}</span>
                            </td>
                            <td>
                              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                                {o.items?.map((item, idx) => (
                                  <span key={idx} style={{ fontSize: "0.9rem" }}>
                                    • {item.product?.name} (x{item.quantity})
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td style={{ fontWeight: "700", color: "#fff" }}>
                              ${o.total?.toFixed(2)}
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
              </div>
            )}

            {/* --- TAB 4: PAYOUT SETTINGS --- */}
            {activeTab === "payout" && (
              <div className="glass-panel" style={{ padding: "30px", maxWidth: "600px", margin: "0 auto" }}>
                <h3 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "20px" }}>Bank & Payout Details</h3>
                <p style={{ color: "var(--text-secondary)", marginBottom: "20px", fontSize: "0.95rem" }}>
                  Connect your bank account so we can automatically credit your earnings when a customer purchases your products.
                </p>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  setError("");
                  setSuccess("");
                  setLoading(true);
                  try {
                    await api.put("/stores/payout", { 
                      storeId: store._id, 
                      payoutDetails: { bankName, accountNumber, routingNumber } 
                    });
                    setSuccess("Payout details updated successfully!");
                    fetchVendorData();
                  } catch (err) {
                    console.error(err);
                    setError("Failed to update payout details.");
                  } finally {
                    setLoading(false);
                  }
                }}>
                  <div className="form-group">
                    <label>Bank Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Chase, Bank of America"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Account Number</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Enter Account Number"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Routing / IFSC Code</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Routing Code"
                      value={routingNumber}
                      onChange={(e) => setRoutingNumber(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn-primary" style={{ marginTop: "10px", width: "100%" }}>
                    Save Payout Details
                  </button>
                </form>
              </div>
            )}
            </React.Fragment>
        )}
        </main>
      <Footer />
    </div>
  );
}
