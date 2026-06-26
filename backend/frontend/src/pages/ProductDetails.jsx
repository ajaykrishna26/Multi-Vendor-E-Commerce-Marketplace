import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";
import { CartContext } from "../context/CartContext";
import { WishlistContext } from "../context/WishlistContext";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { wishlist, toggleWishlist } = useContext(WishlistContext);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  const isWishlisted = wishlist.some((p) => p._id === id);

  useEffect(() => {
    setLoading(true);
    api.get(`/products/${id}`)
      .then((res) => {
        setProduct(res.data);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load product details.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
    }
  };

  const handleBuyNow = () => {
    if (product) {
      addToCart(product, quantity);
      navigate("/checkout");
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <Navbar />
        <main className="main-content" style={{ textAlign: "center", padding: "100px 0" }}>
          <div>Loading product details...</div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="app-container">
        <Navbar />
        <main className="main-content" style={{ textAlign: "center", padding: "100px 0" }}>
          <div className="alert-banner alert-error" style={{ maxWidth: "500px", margin: "0 auto" }}>
            ⚠️ {error || "Product not found"}
          </div>
          <Link to="/" className="btn-secondary" style={{ display: "inline-block", marginTop: "20px" }}>
            Back to Home
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const mainImage = product.images && product.images.length > 0 ? product.images[0].url : "";
  const placeholderImg = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80";

  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <div style={{ marginBottom: "20px" }}>
          <Link to="/" style={{ color: "var(--text-secondary)" }}>&larr; Back to Shop</Link>
        </div>

        <div className="product-detail-container">
          <div className="detail-img-card glass-panel">
            <img
              src={mainImage || placeholderImg}
              alt={product.name}
              className="detail-img"
            />
          </div>

          <div className="detail-info">
            <span style={{ textTransform: "uppercase", color: "var(--accent-color)", fontWeight: "600", fontSize: "0.85rem", letterSpacing: "0.05em" }}>
              {product.category?.name || "General"}
            </span>
            <h1 className="detail-title">{product.name}</h1>
            <div className="detail-price">${product.price?.toFixed(2)}</div>
            <p className="detail-desc">{product.description || "No product description provided by the vendor."}</p>

            <div className="glass-panel" style={{ padding: "20px", marginBottom: "30px" }}>
              <div className="detail-meta-item">
                <span className="detail-meta-label">Vendor Store:</span>
                <span>🏪 {product.store?.name || "Independent Seller"}</span>
              </div>
              <div className="detail-meta-item">
                <span className="detail-meta-label">Stock Status:</span>
                <span className={product.stock > 0 ? "stock-in" : "stock-out"} style={{ fontWeight: "600", padding: "2px 8px", borderRadius: "20px" }}>
                  {product.stock > 0 ? `${product.stock} items left` : "Out of stock"}
                </span>
              </div>
            </div>

            {product.stock > 0 ? (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px" }}>
                  <span style={{ fontWeight: "600", fontSize: "0.95rem" }}>Quantity:</span>
                  <div className="cart-item-qty">
                    <button
                      className="qty-btn"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                    >
                      -
                    </button>
                    <span style={{ width: "30px", textAlign: "center", fontWeight: "600" }}>{quantity}</span>
                    <button
                      className="qty-btn"
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      disabled={quantity >= product.stock}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="detail-actions" style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                  <button className="btn-secondary" style={{ flex: "1 1 calc(50% - 6px)" }} onClick={handleAddToCart}>
                    🛒 Add to Cart
                  </button>
                  <button className="btn-primary" style={{ flex: "1 1 calc(50% - 6px)" }} onClick={handleBuyNow}>
                    ⚡ Buy Now
                  </button>
                  <button
                    className={`btn-secondary ${isWishlisted ? "active" : ""}`}
                    onClick={() => toggleWishlist(product)}
                    style={{ width: "100%", padding: "12px 18px", color: isWishlisted ? "var(--danger-color)" : "inherit" }}
                  >
                    {isWishlisted ? "❤️ Wishlisted" : "🤍 Add to Wishlist"}
                  </button>
                </div>
              </div>
            ) : (
              <button className="btn-secondary" style={{ width: "100%", cursor: "not-allowed" }} disabled>
                Out of Stock
              </button>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
