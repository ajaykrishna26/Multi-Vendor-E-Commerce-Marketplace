import React from "react";

export default function Footer() {
  return (
    <footer className="footer">
      <div style={{ marginBottom: 12 }}>
        <strong>Multi-Vendor E-Commerce Marketplace</strong>
      </div>
      <div>
        &copy; {new Date().getFullYear()} All Rights Reserved. Powered by Premium Glassmorphic Design.
      </div>
    </footer>
  );
}
