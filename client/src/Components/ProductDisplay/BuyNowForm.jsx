import React, { useState, useContext } from "react";
import { ShopContext } from "../../Context/ShopContext";

const BuyNowForm = ({ product, onOrderPlaced }) => {
  const { cartItems } = useContext(ShopContext);
  const [address, setAddress] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    // Compose order details
    const orderDetails = `Order for: ${product.name}\nPrice: ₹${product.price}\nName: ${name}\nMobile: ${mobile}\nAddress: ${address}`;
    // WhatsApp API link (admin number must be set)
    const adminNumber = "919068631598"; // e.g. 919999999999
    const whatsappUrl = `https://wa.me/${adminNumber}?text=${encodeURIComponent(
      orderDetails
    )}`;
    window.open(whatsappUrl, "_blank");
    setSending(false);
    setSuccess(true);
    if (onOrderPlaced) onOrderPlaced();
  };

  if (success) {
    return (
      <div>Order details sent! You will receive a QR for payment soon.</div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: "flex", flexDirection: "column", gap: 12 }}
    >
      <h2>Enter Delivery Details</h2>
      <label>
        Name:
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label>
        Mobile:
        <input
          required
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
        />
      </label>
      <label>
        Address:
        <textarea
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </label>
      <button type="submit" disabled={sending}>
        {sending ? "Sending..." : "Send Order via WhatsApp"}
      </button>
    </form>
  );
};

export default BuyNowForm;
