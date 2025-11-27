import React, { useContext, useRef } from "react";
import "./Navbar.css";
import cart_icon from "../Assets/cart_icon.png";
import { Link } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";

const Navbar = () => {
  const { getTotalCartItems } = useContext(ShopContext);
  const menuRef = useRef();

  return (
    <div className="navbar">
      <Link
        to="/"
        className="nav-logo"
        style={{ textDecoration: "none", color: "inherit" }}
      >
        <img
          src="/kalpvastra-logo.png"
          alt="Kalpvastra Logo"
          style={{
            height: "64px",
            width: "64px",
            objectFit: "contain",
            marginRight: "12px",
            boxShadow: "0 0 16px 4px #bfa14a, 0 2px 16px 2px #fff8e1",
            borderRadius: "50%",
            background: "#fffbe8",
          }}
        />
        <p>Kalpvastra</p>
      </Link>
      {/* Dropdown/arrow removed for mobile and all views */}
      {/* Removed Shop, Men, Women, Kids, and search options from nav menu */}
      <ul ref={menuRef} className="nav-menu"></ul>
      <div className="nav-login-cart">
        {localStorage.getItem("auth-token") ? (
          <button
            onClick={() => {
              localStorage.removeItem("auth-token");
              window.location.replace("/");
            }}
          >
            Logout
          </button>
        ) : (
          <Link to="/login">
            <button>Login</button>
          </Link>
        )}
        <Link to="/cart">
          <img src={cart_icon} alt="" />
        </Link>
        <div className="nav-cart-count">{getTotalCartItems()}</div>
      </div>
    </div>
  );
};

export default Navbar;
