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
      
      {/* Colorful Marketplace Hero */}
      <section className="market-hero">
        <div className="market-hero-copy">
          <span className="market-pill">Live multi-vendor market</span>
          <h1>Discover the Future of Shopping</h1>
          <p>
            Explore bright storefronts, quick deals, fresh collections, and everyday essentials from trusted local vendors.
          </p>
          <div className="market-actions">
            <button className="btn-primary market-cta" onClick={() => document.getElementById("products-title")?.scrollIntoView({ behavior: "smooth" })}>
              Browse Products
            </button>
            <button className="btn-secondary market-secondary" onClick={() => navigate(user?.role === "vendor" ? "/dashboard/vendor" : "/register")}>
              Start Selling
            </button>
          </div>
          <div className="market-categories" aria-label="Popular marketplace categories">
            <span>Fashion</span>
            <span>Electronics</span>
            <span>Beauty</span>
            <span>Home</span>
          </div>
        </div>

      </section>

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
          <ProductGrid products={filteredProducts} compact />
        )}
      </main>
      
      <Footer />
    </div>
  );
}
