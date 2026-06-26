import React, { useContext } from "react";
import { useNavigate, Link, NavLink } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";


export default function Navbar({ onSearch }) {
  const { user, logoutUser } = useContext(AuthContext);
  const { cart } = useContext(CartContext);
  const navigate = useNavigate();

  const totalCartItems = cart?.reduce((sum, item) => sum + (item.quantity || 1), 0) || 0;

  const handleSearchChange = (e) => {
    if (onSearch) {
      onSearch(e.target.value);
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        🏪 Marketplace
      </Link>

      <div className="nav-search">
        <input
          type="text"
          placeholder="Search products..."
          onChange={handleSearchChange} />
      </div>

      <div className="nav-links">
        <NavLink to="/" className="nav-link">
          Home
        </NavLink>

        {user ? (
          <>
            <NavLink to="/wishlist" className="nav-link">
              💖 Wishlist
            </NavLink>
            <NavLink to="/cart" className="nav-link">
              🛒 Cart {totalCartItems > 0 && <span className="badge">{totalCartItems}</span>}
            </NavLink>
            <NavLink to="/orders" className="nav-link">
              📦 Orders
            </NavLink>

            {user.role === "admin" && (
              <NavLink to="/dashboard/admin" className="nav-link">
                📊 Admin
              </NavLink>
            )}
            {user.role === "vendor" && (
              <NavLink to="/dashboard/vendor" className="nav-link">
                🏬 Store Admin
              </NavLink>
            )}

            <span className="nav-link" style={{ cursor: "default", color: "var(--text-primary)" }}>
              👤 {user.name} ({user.role})
            </span>

            <button onClick={handleLogout} className="btn-secondary" style={{ padding: "6px 12px", display: "flex", alignItems: "center", gap: "4px" }}>
              🚪 Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className="nav-link">
              Login
            </NavLink>
            <NavLink to="/register" className="nav-link">
              Register
            </NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
