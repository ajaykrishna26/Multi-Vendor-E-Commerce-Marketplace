import React from "react";
import ProductCard from "./ProductCard";

export default function ProductGrid({ products = [], compact = false }) {
  if (products.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-secondary)" }}>
        <div style={{ fontSize: "3rem", marginBottom: "16px" }}>🔍</div>
        <h3>No Products Found</h3>
        <p>Try searching for a different keyword or category.</p>
      </div>
    );
  }

  return (
    <div className={`products-grid ${compact ? "products-grid-compact" : ""}`}>
      {products.map((product) => (
        <ProductCard key={product._id} product={product} compact={compact} />
      ))}
    </div>
  );
}
