import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import ProductGrid from "../components/ProductGrid";
import { getProducts } from "../services/productService";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    let mounted = true;
    getProducts()
      .then((res) => {
        if (mounted) {
          setProducts(res.data || []);
          setFilteredProducts(res.data || []);
        }
      })
      .catch((err) => console.error("Error loading products:", err.message))
      .finally(() => mounted && setLoading(false));
    return () => (mounted = false);
  }, []);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (!query) {
      setFilteredProducts(products);
    } else {
      const lowerQuery = query.toLowerCase();
      const filtered = products.filter(
        (p) =>
          p.name?.toLowerCase().includes(lowerQuery) ||
          p.description?.toLowerCase().includes(lowerQuery) ||
          p.category?.name?.toLowerCase().includes(lowerQuery)
      );
      setFilteredProducts(filtered);
    }
  };

  return (
    <div className="app-container">
      <Navbar onSearch={handleSearch} />
      
      {/* Premium Hero Banner */}
      <div 
        className="glass-panel"
        style={{
          margin: "40px auto 20px auto",
          maxWidth: "1240px",
          width: "calc(100% - 40px)",
          padding: "60px 40px",
          textAlign: "center",
          background: "linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(168, 85, 247, 0.15))",
          border: "1px solid rgba(255, 255, 255, 0.05)"
        }}
      >
        <h1 style={{ fontSize: "3rem", fontWeight: "800", marginBottom: "16px", letterSpacing: "-0.02em" }}>
          Discover the Future of Shopping
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1.2rem", maxWidth: "600px", margin: "0 auto 30px auto" }}>
          A premium multi-vendor marketplace with high quality products, instant ordering, and seamless tracking.
        </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
            <button className="btn-primary" style={{ width: "auto", padding: "12px 30px" }} onClick={() => document.getElementById("products-title")?.scrollIntoView({ behavior: "smooth" })}>
              Browse Products
            </button>
          </div>
      </div>

        {/* Marketing Sections - Hidden if logged in */}
        {!user && (
          <>
            <section className="marketing-section" style={{
              margin: "40px auto",
              maxWidth: "1240px",
              width: "calc(100% - 40px)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "24px",
            }}>
              <div className="feature-card glass-panel" style={{ padding: "30px", textAlign: "center" }}>
                <h3 style={{ marginBottom: "12px" }}>🛍️ Wide Product Range</h3>
                <p>Thousands of high‑quality items across multiple categories, curated for premium shoppers.</p>
              </div>
              <div className="feature-card glass-panel" style={{ padding: "30px", textAlign: "center" }}>
                <h3 style={{ marginBottom: "12px" }}>⚡ Fast & Secure Checkout</h3>
                <p>Instant ordering with encrypted payments and real‑time order tracking.</p>
              </div>
              <div className="feature-card glass-panel" style={{ padding: "30px", textAlign: "center" }}>
                <h3 style={{ marginBottom: "12px" }}>🏆 Trusted Vendors</h3>
                <p>Verified multi‑vendor stores, each offering unique branding and dedicated support.</p>
              </div>
            </section>

            {/* Testimonials */}
            <section className="testimonials" style={{
              margin: "60px auto",
              maxWidth: "1240px",
              width: "calc(100% - 40px)",
              textAlign: "center",
            }}>
              <h2 style={{ fontSize: "2rem", marginBottom: "24px" }}>What Our Shoppers Say</h2>
              <div className="testimonial-carousel" style={{ display: "flex", overflowX: "auto", gap: "20px", padding: "10px 0" }}>
                <div className="testimonial glass-panel" style={{ minWidth: "260px", padding: "20px" }}>
                  <p>“The selection is amazing and the checkout was a breeze!”</p>
                  <p style={{ fontWeight: "600", marginTop: "8px" }}> Benson ., Customer</p>
                </div>
                <div className="testimonial glass-panel" style={{ minWidth: "260px", padding: "20px" }}>
                  <p>“My store’s visibility exploded after joining the marketplace.”</p>
                  <p style={{ fontWeight: "600", marginTop: "8px" }}>— Alex P., Vendor</p>
                </div>
                <div className="testimonial glass-panel" style={{ minWidth: "260px", padding: "20px" }}>
                  <p>“Secure payments and fast shipping keep me coming back.”</p>
                  <p style={{ fontWeight: "600", marginTop: "8px" }}>— Carlos R., Customer</p>
                </div>
              </div>
            </section>
          </>
        )}

      <main className="main-content" style={{ padding: "20px" }}>
        <div className="products-section-header">
          <h2 id="products-title" style={{ fontSize: "1.75rem", fontWeight: "700" }}>
            {searchQuery ? `Search Results for "${searchQuery}"` : "Featured Products"}
          </h2>
          <span style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Showing {filteredProducts.length} items
          </span>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "300px" }}>
            <div style={{ fontSize: "1.2rem", color: "var(--text-secondary)" }}>Loading premium products...</div>
          </div>
        ) : (
          <ProductGrid products={filteredProducts} />
        )}
      </main>
      
      <Footer />
    </div>
  );
}
