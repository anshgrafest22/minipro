import React, { useContext, useState } from "react";
import { ShopContext } from "../../Context/ShopContext";
import { toast } from "sonner";
import "./Checkout.css";

const Checkout = () => {
  const { cartItems, all_product, getTotalCartAmount, clearCart } =
    useContext(ShopContext);

  const subtotal = getTotalCartAmount();
  const shipping = subtotal > 1000 ? 0 : 100;

  const total = subtotal + shipping;
  const razorpayEnabled = true;
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      alert("Please fill in Full Name");
      return false;
    }
    if (!formData.phone.trim()) {
      alert("Please fill in Phone Number");
      return false;
    }
    if (!formData.address.trim()) {
      alert("Please fill in Shipping Address");
      return false;
    }
    return true;
  };

  // ===== WhatsApp Order =====
  const handleWhatsAppOrder = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    let message = `🛍️ *New Order from ${formData.fullName}*\n\n`;
    message += `📋 *Customer Details*\n`;
    message += `Name: ${formData.fullName}\nEmail: ${formData.email}\nPhone: ${formData.phone}\nAddress: ${formData.address}\n\n`;
    message += `🛒 *Order Items*\n`;

    Object.entries(cartItems)
      .filter(([_, item]) => item && item.quantity > 0)
      .forEach(([_, item]) => {
        const product = all_product.find(
          (p) => String(p.id) === String(item.id)
        );
        if (product) {
          message += `- ${product.name} (Size: ${item.size}, Qty: ${
            item.quantity
          }) - ₹${(product.price * item.quantity).toFixed(2)}\n`;
        }
      });

    message += `\n💰 *Order Summary*\nSubtotal: ₹${subtotal.toFixed(
      2
    )}\nShipping: ${
      shipping === 0 ? "FREE" : `₹${shipping.toFixed(2)}`
    }\nTotal: ₹${total.toFixed(2)}\n`;

    const encodedMessage = encodeURIComponent(message);
    const phoneNumber = "919068631598";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

    try {
      const successClear = await clearCart();
      if (successClear) {
        window.open(whatsappUrl, "_blank");
        setTimeout(() => {
          const authToken = localStorage.getItem("auth-token");
          localStorage.clear();
          if (authToken) localStorage.setItem("auth-token", authToken);
          window.location.href = "/";
        }, 1000);
      } else {
        alert("Issue clearing cart. Page will refresh.");
        window.location.reload();
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Unexpected error. Please try again.");
      window.location.reload();
    }
  };

  // ===== Razorpay Payment =====
  const handleRazorpayPayment = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    try {
      // 1️⃣ Create order in backend
      const res = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/payment/create-order`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: total, currency: "INR" }),
        }
      );

      const order = await res.json();

      // 2️⃣ Setup Razorpay options
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY,
        amount: order.amount,
        currency: order.currency,
        name: "Kalpvastra",
        description: "Order Payment",
        order_id: order.id,
        handler: async function (response) {
          try {
            // 3️⃣ Verify only signature
            const verifyRes = await fetch(
              `${process.env.REACT_APP_BACKEND_URL}/api/payment/verify-payment`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpayOrderId: order.id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              }
            );

            const data = await verifyRes.json();
            setLoading(false);

            if (data.success) {
              setSuccess(true);
              await clearCart();

              toast.success("✅ Order Confirmed!", {
                description:
                  "Your payment was successful. Confirmation email will arrive shortly.",
                position: "center",
              });

              setTimeout(() => {
                window.location.href = "/";
              }, 8000);
            } else {
              toast.error("⚠️ Payment succeeded, but verification failed.", {
                position: "center",
              });
            }
          } catch (err) {
            setLoading(false);
            console.error(err);
            toast.error("❌ Payment succeeded, but server error occurred.", {
              position: "center",
            });
          }
        },
        prefill: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.phone,
        },
        notes: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          items: JSON.stringify(
            Object.entries(cartItems)
              .filter(([_, item]) => item && item.quantity > 0)
              .map(([_, item]) => {
                const product = all_product.find(
                  (p) => String(p.id) === String(item.id)
                );
                return {
                  id: product.id,
                  name: product.name,
                  size: item.size,
                  quantity: item.quantity,
                  price: product.price,
                };
              })
          ),
          subtotal,
          shipping,
          total,
        },
        theme: { color: "#bfa14a" },
        modal: {
          ondismiss: function () {
            setLoading(false);
            toast.error("❌ Payment cancelled or failed. Please try again.", {
              position: "center",
            });
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      setLoading(false);
      console.error("Payment error:", error);
      toast.error("❌ Could not initiate payment.", { position: "center" });
    }
  };

  // ✅ Success screen
  if (success) {
    return (
      <div className="success-screen">
        <h2>✅ Order Confirmed!</h2>
        <p>You will be redirected to home in a few seconds...</p>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      {loading && (
        <div className="loader-overlay">
          <div className="loader"></div>
          <p>Please wait, confirming your payment...</p>
        </div>
      )}

      <div className="checkout-form-container">
        <h2>Checkout</h2>
        <form>
          <div className="form-group">
            <h3>Shipping Information</h3>
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={formData.fullName}
              onChange={handleInputChange}
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleInputChange}
            />
            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleInputChange}
            />
            <textarea
              name="address"
              placeholder="Shipping Address"
              rows={4}
              value={formData.address}
              onChange={handleInputChange}
            />
          </div>

          <div className="button-group">
            <button
              type="button"
              className="checkout-button whatsapp"
              onClick={handleWhatsAppOrder}
            >
              Place Order via WhatsApp
            </button>
          </div>
        </form>
      </div>

      {/* ===== Order Summary ===== */}
      <div className="order-summary">
        <h3>Order Summary</h3>
        <div className="order-items">
          {Object.entries(cartItems)
            .filter(([_, item]) => item && item.quantity > 0)
            .map(([key, item]) => {
              const product = all_product.find(
                (p) => String(p.id) === String(item.id)
              );
              if (!product) return null;
              return (
                <div key={key} className="order-item">
                  <div className="item-details">
                    <span className="item-name">{product.name}</span>
                    <span className="item-meta">
                      Size: {item.size} | Qty: {item.quantity}
                    </span>
                  </div>
                  <span className="item-price">
                    ₹{(product.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              );
            })}
        </div>

        <div className="order-totals">
          <div className="total-row">
            <span>Subtotal</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>
          <div className="total-row">
            <span>Shipping</span>
            <span>{shipping === 0 ? "FREE" : `₹${shipping.toFixed(2)}`}</span>
          </div>
          <div className="total-row grand-total">
            <span>Total</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
