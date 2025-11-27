import React, { useContext } from "react";
import "./CartItems.css";
import { ShopContext } from "../../Context/ShopContext";
import remove_icon from "../Assets/cart_cross_icon.png";
import { useNavigate } from "react-router-dom";

const CartItems = () => {
  const navigate = useNavigate();
  const {
    getTotalCartAmount,
    all_product,
    cartItems,
    removeFromCart,
    addToCart,
  } = useContext(ShopContext);

  // Wait for products to load
  if (!all_product || all_product.length === 0) {
    return (
      <div className="cart-amazon-container">
        <h2 className="cart-amazon-heading">Shopping Cart</h2>
        <div
          style={{
            textAlign: "center",
            padding: "2rem 0",
            color: "#bfa14a",
            fontWeight: 600,
            fontSize: "1.3rem",
          }}
        >
          Loading products...
        </div>
      </div>
    );
  }

  // Render cart items with details (id, size, quantity)
  const cartItemElements = Object.entries(cartItems)
    .filter(([_, item]) => item && item.quantity > 0)
    .map(([key, item]) => {
      const product = all_product.find((p) => String(p.id) === String(item.id));
      if (!product) {
        return (
          <div key={key} className="cart-amazon-row">
            <div className="cart-amazon-details">
              <div className="cart-amazon-title">
                Product not found (ID: {item.id})
              </div>
              <div className="cart-amazon-meta">Size: {item.size}</div>
              <div className="cart-amazon-qty">Qty: {item.quantity}</div>
            </div>
          </div>
        );
      }
      return (
        <div key={key} className="cart-amazon-row">
          <div className="cart-amazon-imgbox">
            <img
              src={product.images?.front || product.images?.back}
              alt={product.name}
              className="cart-amazon-img"
            />
          </div>
          <div className="cart-amazon-details">
            <div className="cart-amazon-title">{product.name}</div>
            <div className="cart-amazon-desc">
              {product.designDetails || product.category}
            </div>
            <div className="cart-amazon-meta">
              <span className="cart-amazon-meta-label">Size:</span>{" "}
              <span>{item.size}</span>
            </div>
            <div className="cart-amazon-actions">
              <button
                className="cart-amazon-qty-btn"
                onClick={() => removeFromCart(item.id, item.size)}
              >
                -
              </button>
              <span className="cart-amazon-qty">{item.quantity}</span>
              <button
                className="cart-amazon-qty-btn"
                onClick={() => {
                  const productData = all_product.find(
                    (p) => String(p.id) === String(item.id)
                  );
                  addToCart(item.id, item.size, productData);
                }}
              >
                +
              </button>
              <button
                className="cart-amazon-remove-btn"
                onClick={() => removeFromCart(item.id, item.size)}
              >
                <img src={remove_icon} alt="Remove" /> Delete
              </button>
            </div>
          </div>
          <div className="cart-amazon-pricebox">
            <div className="cart-amazon-price">
              ₹{(product.price * item.quantity).toFixed(2)}
            </div>
          </div>
        </div>
      );
    });

  return (
    <div className="cart-amazon-container">
      <h2 className="cart-amazon-heading">Shopping Cart</h2>
      {cartItemElements.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "2rem 0",
            color: "#bfa14a",
            fontWeight: 600,
            fontSize: "1.3rem",
          }}
        >
          Your cart is empty.
        </div>
      ) : (
        <>
          {cartItemElements}
          <div className="cart-amazon-summary">
            <div className="cart-amazon-summary-row">
              <span>Subtotal ({cartItemElements.length} items):</span>
              <span className="cart-amazon-summary-price">
                ₹{getTotalCartAmount().toFixed(2)}
              </span>
            </div>
            <button
              className="cart-amazon-checkout-btn"
              disabled={cartItemElements.length === 0}
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default CartItems;
