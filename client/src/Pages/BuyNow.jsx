import React from "react";
import { useLocation } from "react-router-dom";
import "./Checkout/Checkout.css";
import { toast } from "sonner";

const BuyNow = () => {
  const location = useLocation();
  const { product, size } = location.state || {};
  const razorpayEnabled = true;
  const [formData, setFormData] = React.useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
  });

  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);

  if (!product || !size) {
    return <div>No product selected for Buy Now.</div>;
  }

  // 🔹 Shipping logic
  const shippingCost = product.price < 1000 ? 100 : 0;

  const totalAmount = product.price + shippingCost;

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

  const handleWhatsAppOrder = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    let message = `🛍️ *Buy Now Order from ${formData.fullName}*\n\n`;
    message += `📋 *Customer Details*\n`;
    message += `Name: ${formData.fullName}\n`;
    message += `Email: ${formData.email}\n`;
    message += `Phone: ${formData.phone}\n`;
    message += `Address: ${formData.address}\n\n`;
    message += `🛒 *Order Item*\n`;
    message += `- ${product.name} (Size: ${size}) - ₹${product.price.toFixed(
      2
    )}\n`;
    message += `\n💰 *Order Summary*\n`;
    message += `Subtotal: ₹${product.price.toFixed(2)}\n`;
    message += `Shipping: ${shippingCost > 0 ? `₹${shippingCost}` : "FREE"}\n`;
    message += `Total: ₹${totalAmount.toFixed(2)}\n`;

    const encodedMessage = encodeURIComponent(message);
    const phoneNumber = "919068631598";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
  };

  const handleRazorpayPayment = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const amountToSend = totalAmount;

    const res = await fetch(
      `${process.env.REACT_APP_BACKEND_URL}/api/payment/create-order`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amountToSend, currency: "INR" }),
      }
    );

    const order = await res.json();

    const options = {
      key: process.env.REACT_APP_RAZORPAY_KEY,
      amount: order.amount,
      currency: order.currency,
      name: "Kalpvastra",
      description: "Order Payment",
      order_id: order.id,
      handler: async function (response) {
        setLoading(true);

        try {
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

            toast.success("✅ Order Confirmed!", {
              description: "Your payment was successful.",
              position: "center",
            });

            setTimeout(() => {
              window.location.href = "/";
            }, 8000);
          } else {
            toast.error("⚠️ Payment verification failed: " + data.message, {
              position: "center",
            });
          }
        } catch (error) {
          setLoading(false);
          console.error(error);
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
        items: JSON.stringify([
          {
            id: product.id || product._id, // <--- fix here
            type: product.type || "pattern",
            name: product.name,
            size: size !== "NA" ? size : null, // normalize NA to null
            quantity: 1,
            price: product.price,
          },
        ]),
        subtotal: product.price,
        shipping: shippingCost,
        total: totalAmount,
      },
      theme: { color: "#bfa14a" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  // 🔹 Success screen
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
        <h2>Buy Now</h2>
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
              placeholder="Email (Optional)"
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
              className="checkout-button"
              onClick={handleWhatsAppOrder}
            >
              Place Order via WhatsApp
            </button>
          </div>
        </form>
      </div>

      <div className="order-summary">
        <h3>Order Summary</h3>
        <div className="order-items">
          <div className="order-item">
            <div className="item-details">
              <span className="item-name">{product.name}</span>
              <span className="item-meta">Size: {size} | Qty: 1</span>
            </div>
            <span className="item-price">₹{product.price.toFixed(2)}</span>
          </div>
        </div>
        <div className="order-totals">
          <div className="total-row">
            <span>Subtotal</span>
            <span>₹{product.price.toFixed(2)}</span>
          </div>
          <div className="total-row">
            <span>Shipping</span>
            <span>{shippingCost > 0 ? `₹${shippingCost}` : "FREE"}</span>
          </div>
          <div className="total-row grand-total">
            <span>Total</span>
            <span>₹{totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyNow;
