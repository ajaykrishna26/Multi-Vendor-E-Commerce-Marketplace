import React, { useContext } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { WishlistContext } from "../context/WishlistContext";
import { CartContext } from "../context/CartContext";

export default function Wishlist() {
  const { wishlist, toggleWishlist } = useContext(WishlistContext);
  const { addToCart } = useContext(CartContext);

  const handleAddToCart = (product) => {
    if (product.stock > 0) {
      addToCart(product, 1);
    }
  };

  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <h2 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "30px" }}>My Wishlist</h2>

        {wishlist.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: "center", padding: "60px 20px" }}>
            <div style={{ fontSize: "4rem", marginBottom: "20px" }}>💖</div>
            <h3>Your Wishlist is Empty</h3>
            <p style={{ color: "var(--text-secondary)", marginBottom: "30px" }}>
              Explore products and add items to your wishlist.
            </p>
            <Link to="/" className="btn-primary" style={{ display: "inline-block", width: "auto" }}>
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="products-grid">
            {wishlist.map((product) => {
              const mainImage = product.images && product.images.length > 0 ? product.images[0].url : "";
              const placeholderImg = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80";

              return (
                <div key={product._id} className="product-card glass-panel" style={{ position: "relative" }}>
                  <div className="product-img-wrapper">
                    <img
                      src={mainImage || placeholderImg}
                      alt={product.name}
                      className="product-img"
                    />
                    <button
                      className="wishlist-btn active"
                      onClick={() => toggleWishlist(product)}
                      title="Remove from Wishlist"
                    >
                      ♥
                    </button>
                  </div>

                  <div className="product-info">
                    <div className="product-cat">{product.category?.name || "General"}</div>
                    <h3 className="product-title">
                      <Link to={`/product/${product._id}`}>{product.name}</Link>
                    </h3>
                    <p className="product-desc">{product.description || "No description available."}</p>

                    <div className="product-meta">
                      <div>
                        <div className="product-price">${product.price?.toFixed(2)}</div>
                      </div>

                      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <button
                          onClick={() => toggleWishlist(product)}
                          className="btn-secondary"
                          style={{ padding: "6px 12px", fontSize: "0.8rem", borderColor: "var(--danger-color)", color: "var(--danger-color)" }}
                        >
                          Remove
                        </button>

                        {product.stock > 0 ? (
                          <button
                            onClick={() => handleAddToCart(product)}
                            className="btn-primary"
                            style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                          >
                            + Cart
                          </button>
                        ) : (
                          <span style={{ fontSize: "0.75rem", color: "var(--danger-color)" }}>Out of stock</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
