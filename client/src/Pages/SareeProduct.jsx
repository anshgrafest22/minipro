import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ShopContext } from "../Context/ShopContext";
import { toast } from "sonner";
import ProductDisplay from "../Components/ProductDisplay/ProductDisplay";
import DescriptionBox from "../Components/DescriptionBox/DescriptionBox";
import "../Pages/CSS/Product.css";

const SareeProduct = () => {
  const { sareeId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(ShopContext);

  const [saree, setSaree] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deliveryWindow, setDeliveryWindow] = useState("");

  useEffect(() => {
    fetch(`${process.env.REACT_APP_BACKEND_URL}/api/sarees/${sareeId}`)
      .then((res) => res.json())
      .then((data) => {
        setSaree(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [sareeId]);

  // ✅ Delivery window (8–14 days)
  useEffect(() => {
    const formatDate = (date) => {
      const options = { weekday: "short", day: "numeric", month: "short" };
      return date.toLocaleDateString(undefined, options);
    };
    const today = new Date();
    const minDate = new Date(today);
    const maxDate = new Date(today);
    minDate.setDate(today.getDate() + 8);
    maxDate.setDate(today.getDate() + 14);
    setDeliveryWindow(`${formatDate(minDate)} - ${formatDate(maxDate)}`);
  }, []);

  if (loading) return <div>Loading saree...</div>;
  if (!saree) return <div>Saree not found.</div>;

  const images = saree.images
    ? Object.values(saree.images).filter(Boolean)
    : [];

  const handleAddToCart = () => {
    addToCart(saree._id, "NA", saree);
    toast.success("Saree added to cart!");
  };

  const handleBuyNow = () => {
    navigate("/buynow", {
      state: { product: { ...saree, type: "saree" }, size: "NA" },
    });
  };

  return (
    <div className="product-page">
      {/* Breadcrumb */}
      <div className="breadcrumb-container">
        <nav className="breadcrumb-nav">
          <Link to="/" className="breadcrumb-link">
            Home
          </Link>
          <span className="breadcrumb-separator">{">"}</span>
          <Link to="/sarees" className="breadcrumb-link">
            Sarees
          </Link>
          <span className="breadcrumb-separator">{">"}</span>
          <span className="breadcrumb-current">{saree.name}</span>
        </nav>
      </div>

      <div className="product-container">
        {/* Left: Images */}
        <div className="product-left">
          <ProductDisplay images={images} name={saree.name} />
        </div>

        {/* Right: Info */}
        <div className="product-right">
          <h1 className="product-title">{saree.name}</h1>
          <p className="product-desc">{saree.designDetails}</p>

          {/* ✅ Updated price logic */}
          {saree.price > 0 && (
            <div className="product-price">
              {saree.originalPrice > 0 && saree.originalPrice > saree.price ? (
                <>
                  <span className="original-price">₹{saree.originalPrice}</span>
                  <span className="discounted-price">₹{saree.price}</span>
                  <span className="discount-percent">
                    (
                    {Math.round(
                      ((saree.originalPrice - saree.price) /
                        saree.originalPrice) *
                        100
                    )}
                    % off)
                  </span>
                </>
              ) : (
                <span className="discounted-price">₹{saree.price}</span>
              )}
            </div>
          )}

          <div className="delivery-date">
            <p>
              Delivery by: <span>{deliveryWindow}</span>
            </p>
            <p className={saree.inStock ? "in-stock" : "out-of-stock"}>
              {saree.inStock ? "In Stock" : "Out of Stock"}
            </p>
          </div>

          <div className="product-actions">
            <button
              className="buy-now-btn"
              onClick={handleBuyNow}
              disabled={!saree.inStock}
            >
              BUY NOW
            </button>
            <button
              className="add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={!saree.inStock}
            >
              ADD TO CART
            </button>
          </div>

          <div className="product-details-section">
            <h3>Product Details</h3>
            <ul className="product-details-list">
              <li>
                <strong>Material:</strong>{" "}
                <span>{saree.materialComposition || "N/A"}</span>
              </li>
              <li>
                <strong>Length:</strong> <span>{saree.length || "N/A"}</span>
              </li>
              <li>
                <strong>Country of Origin:</strong>{" "}
                <span>{saree.countryOfOrigin || "N/A"}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <DescriptionBox description={saree.description} />
    </div>
  );
};

export default SareeProduct;
