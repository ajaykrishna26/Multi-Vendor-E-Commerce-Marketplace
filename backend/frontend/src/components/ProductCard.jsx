import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { WishlistContext } from "../context/WishlistContext";
import { CartContext } from "../context/CartContext";

export default function ProductCard({ product, compact = false }) {
  const { wishlist, toggleWishlist } = useContext(WishlistContext);
  const { addToCart } = useContext(CartContext);
  const navigate = useNavigate();

  const isWishlisted = wishlist.some(p => p._id === product._id);
  const mainImage = product.images && product.images.length > 0 ? product.images[0].url : "";
  const placeholderImg = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80"; // A premium red sneaker placeholder

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock > 0) {
      addToCart(product, 1);
    }
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock > 0) {
      addToCart(product, 1);
      navigate("/checkout");
    }
  };

  return (
    <Link to={`/product/${product._id}`} className={`product-card glass-panel ${compact ? "product-card-compact" : ""}`}>
      <div className="product-img-wrapper">
        <img
          src={mainImage || placeholderImg}
          alt={product.name}
          className="product-img"
        />
        <button
          className={`wishlist-btn ${isWishlisted ? "active" : ""}`}
          onClick={handleWishlistClick}
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          {isWishlisted ? "♥" : "♡"}
        </button>
      </div>

      <div className="product-info">
        <div className="product-cat">{product.category?.name || "General"}</div>
        <h3 className="product-title">{product.name}</h3>
        <p className="product-desc">{product.description || "No description available."}</p>

        <div className="product-meta">
          <div>
            <div className="product-price">${product.price?.toFixed(2)}</div>
            {product.store && (
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                🏪 {product.store.name}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
            <span className={`product-stock ${product.stock > 0 ? "stock-in" : "stock-out"}`}>
              {product.stock > 0 ? `${product.stock} left` : "Out of Stock"}
            </span>

            {product.stock > 0 && (
              <div style={{ display: "flex", gap: "6px" }}>
                <button
                  onClick={handleAddToCart}
                  className="btn-secondary"
                  style={{ padding: "6px 12px", fontSize: "0.8rem", borderRadius: "6px", background: "rgba(255, 255, 255, 0.1)" }}
                >
                  + Cart
                </button>
                <button
                  onClick={handleBuyNow}
                  className="btn-primary"
                  style={{ padding: "6px 12px", fontSize: "0.8rem", borderRadius: "6px" }}
                >
                  Buy Now
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
