import React, { useEffect, useState, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import ProductDisplay from "../Components/ProductDisplay/ProductDisplay";
import DescriptionBox from "../Components/DescriptionBox/DescriptionBox";
import { ShopContext } from "../Context/ShopContext";
import "./CSS/Product.css";
import sizeChartImgTop from "../Components/Assets/SizeChartTop.png";
import sizeChartImgKurta from "../Components/Assets/SizeChartKurta.png";
import { toast } from "sonner";

const Product = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(ShopContext);
  const [product, setProduct] = useState(null);
  const [patternObj, setPatternObj] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deliveryWindow, setDeliveryWindow] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [showSizeChart, setShowSizeChart] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);

    fetch(`${process.env.REACT_APP_BACKEND_URL}/api/products/${productId}`)
      .then((res) => res.json())
      .then((data) => {
        setProduct(data);
        setPatternObj({
          pattern: data.pattern,
          patternImage: data.patternImage,
          _id: data.patternId,
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [productId]);

  useEffect(() => {
    const formatDate = (date) => {
      const options = { weekday: "short", day: "numeric", month: "short" };
      return date.toLocaleDateString(undefined, options);
    };
    const today = new Date();
    const minDate = new Date();
    const maxDate = new Date();
    minDate.setDate(today.getDate() + 8);
    maxDate.setDate(today.getDate() + 14);
    setDeliveryWindow(`${formatDate(minDate)} - ${formatDate(maxDate)}`);
  }, []);

  if (loading) return <div>Loading product...</div>;
  if (!product) return <div>Product not found.</div>;

  const images = [product?.images?.front, product?.images?.back].filter(
    Boolean
  );

  // ✅ Common validation for combos
  const validateComboSelection = () => {
    if (!selectedSize) return false;

    const parts = selectedSize.split("_");
    if (product.category === "family combo" && parts.length === 3) {
      return parts.every((p) => p.trim() !== "");
    }
    if (
      (product.category === "couple combo" ||
        product.category === "mother daughter combo") &&
      parts.length === 2
    ) {
      return parts.every((p) => p.trim() !== "");
    }
    return false;
  };

  const handleBuyNow = () => {
    if (
      (product.category === "couple combo" ||
        product.category === "mother daughter combo" ||
        product.category === "family combo") &&
      !validateComboSelection()
    ) {
      toast.warning("Please select all sizes before buying");
      return;
    }

    if (!selectedSize) {
      toast.warning("Please select a size before buying");
      return;
    }

    navigate("/buynow", { state: { product, size: selectedSize } });
  };

  const handleAddToCart = () => {
    if (
      (product.category === "couple combo" ||
        product.category === "mother daughter combo" ||
        product.category === "family combo") &&
      !validateComboSelection()
    ) {
      toast.warning("Please select all sizes before adding to cart");
      return;
    }

    if (!selectedSize) {
      toast.warning("Please select a size before adding to cart");
      return;
    }

    addToCart(product.id, selectedSize, product);
    toast.success("Added to cart successfully!");
  };

  // ✅ Price display logic
  const showDiscount =
    product.originalPrice > 0 && product.originalPrice > product.price;
  const discountPercent = showDiscount
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      )
    : 0;

  return (
    <div className="product-page">
      {/* Breadcrumb */}
      <div className="breadcrumb-container">
        <nav className="breadcrumb-nav">
          <Link to="/" className="breadcrumb-link">
            Home
          </Link>
          {patternObj && (
            <>
              <span className="breadcrumb-separator">{">"}</span>
              <Link
                to={`/pattern/${encodeURIComponent(patternObj.pattern)}`}
                className="breadcrumb-link"
              >
                {patternObj.pattern.replace(/_/g, " ")}
              </Link>
            </>
          )}
          {product && (
            <>
              <span className="breadcrumb-separator">{">"}</span>
              <span className="breadcrumb-current">
                {product.name.replace(/_/g, " ")}
              </span>
            </>
          )}
        </nav>
      </div>

      <div className="product-container">
        {/* Left: Images */}
        <div className="product-left">
          <ProductDisplay images={images} name={product.name} />
        </div>

        {/* Right: Info */}
        <div className="product-right">
          <h1 className="product-title">{product.name}</h1>
          <p className="product-desc">{product.designDetails}</p>

          {/* ✅ Price with discount */}
          <div className="product-price">
            {showDiscount ? (
              <>
                <span className="original-price">₹{product.originalPrice}</span>
                <span className="discounted-price">₹{product.price}</span>
                <span className="discount-percent">
                  ({discountPercent}% off)
                </span>
              </>
            ) : (
              <span className="discounted-price">₹{product.price}</span>
            )}
          </div>

          {/* Delivery Info */}
          <div className="delivery-date">
            <p>
              Delivery by: <span>{deliveryWindow}</span>
            </p>
            {product.inStock && <p className="in-stock">In Stock</p>}
          </div>

          {/* ✅ Size Selection */}
          {product.sizes?.length > 0 && (
            <div className="size-section">
              <p className="size-label">Select Size</p>

              {/* Normal category size selector */}
              {(product.category === "top" || product.category === "kurta") && (
                <div className="size-options">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      className={`size-btn ${
                        selectedSize === size ? "selected" : ""
                      }`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              )}

              {/* ✅ Couple Combo */}
              {product.category === "couple combo" && (
                <>
                  <div className="combo-size-group">
                    <p className="size-sub-label">Female Size</p>
                    <div className="size-options">
                      {product.sizes.map((size) => (
                        <button
                          key={`female-${size}`}
                          className={`size-btn ${
                            selectedSize?.split("_")[0] === size
                              ? "selected"
                              : ""
                          }`}
                          onClick={() =>
                            setSelectedSize((prev) => {
                              const maleSize = prev?.split("_")[1] || "";
                              return `${size}_${maleSize}`;
                            })
                          }
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="combo-size-group">
                    <p className="size-sub-label">Male Size</p>
                    <div className="size-options">
                      {product.sizes.map((size) => (
                        <button
                          key={`male-${size}`}
                          className={`size-btn ${
                            selectedSize?.split("_")[1] === size
                              ? "selected"
                              : ""
                          }`}
                          onClick={() =>
                            setSelectedSize((prev) => {
                              const femaleSize = prev?.split("_")[0] || "";
                              return `${femaleSize}_${size}`;
                            })
                          }
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* ✅ Mother Daughter Combo */}
              {product.category === "mother daughter combo" && (
                <>
                  <div className="combo-size-group">
                    <p className="size-sub-label">Mother Size</p>
                    <div className="size-options">
                      {product.sizes.map((size) => (
                        <button
                          key={`mother-${size}`}
                          className={`size-btn ${
                            selectedSize?.split("_")[0] === size
                              ? "selected"
                              : ""
                          }`}
                          onClick={() =>
                            setSelectedSize((prev) => {
                              const daughterSize = prev?.split("_")[1] || "";
                              return `${size}_${daughterSize}`;
                            })
                          }
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="combo-size-group">
                    <p className="size-sub-label">Child Size (Age)</p>
                    <div className="size-options">
                      {["2-3", "3-5", "5-7", "7-9", "9-12"].map((age) => (
                        <button
                          key={`daughter-${age}`}
                          className={`size-btn ${
                            selectedSize?.split("_")[1] === age
                              ? "selected"
                              : ""
                          }`}
                          onClick={() =>
                            setSelectedSize((prev) => {
                              const motherSize = prev?.split("_")[0] || "";
                              return `${motherSize}_${age}`;
                            })
                          }
                        >
                          {age}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* ✅ Family Combo */}
              {product.category === "family combo" && (
                <>
                  {/* Male */}
                  <div className="combo-size-group">
                    <p className="size-sub-label">Male Size</p>
                    <div className="size-options">
                      {product.sizes.map((size) => (
                        <button
                          key={`male-${size}`}
                          className={`size-btn ${
                            selectedSize?.split("_")[0] === size
                              ? "selected"
                              : ""
                          }`}
                          onClick={() =>
                            setSelectedSize((prev) => {
                              const parts = prev?.split("_") || [];
                              const female = parts[1] || "";
                              const child = parts[2] || "";
                              return `${size}_${female}_${child}`;
                            })
                          }
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Female */}
                  <div className="combo-size-group">
                    <p className="size-sub-label">Female Size</p>
                    <div className="size-options">
                      {product.sizes.map((size) => (
                        <button
                          key={`female-${size}`}
                          className={`size-btn ${
                            selectedSize?.split("_")[1] === size
                              ? "selected"
                              : ""
                          }`}
                          onClick={() =>
                            setSelectedSize((prev) => {
                              const parts = prev?.split("_") || [];
                              const male = parts[0] || "";
                              const child = parts[2] || "";
                              return `${male}_${size}_${child}`;
                            })
                          }
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Child */}
                  <div className="combo-size-group">
                    <p className="size-sub-label">Child Size (Age)</p>
                    <div className="size-options">
                      {["2-3", "3-5", "5-7", "7-9", "9-12"].map((age) => (
                        <button
                          key={`child-${age}`}
                          className={`size-btn ${
                            selectedSize?.split("_")[2] === age
                              ? "selected"
                              : ""
                          }`}
                          onClick={() =>
                            setSelectedSize((prev) => {
                              const parts = prev?.split("_") || [];
                              const male = parts[0] || "";
                              const female = parts[1] || "";
                              return `${male}_${female}_${age}`;
                            })
                          }
                        >
                          {age}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* ✅ Size Chart for normal categories */}
              {(product.category === "top" || product.category === "kurta") && (
                <>
                  <p
                    className="size-chart-toggle"
                    onClick={() => setShowSizeChart(!showSizeChart)}
                  >
                    📏 {showSizeChart ? "Hide Size Chart" : "View Size Chart"}
                  </p>
                  <div
                    className={`size-chart-image ${
                      showSizeChart ? "show" : ""
                    }`}
                  >
                    <img
                      src={
                        product.category === "top"
                          ? sizeChartImgTop
                          : sizeChartImgKurta
                      }
                      alt="Size Chart"
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="product-actions">
            <button className="buy-now-btn" onClick={handleBuyNow}>
              BUY NOW
            </button>
            <button className="add-to-cart-btn" onClick={handleAddToCart}>
              ADD TO CART
            </button>
          </div>

          {/* Product Details */}
          {product.productDetails && (
            <div className="product-details-section">
              <h3>Product Details</h3>
              <ul className="product-details-list">
                {Object.entries(product.productDetails).map(([key, value]) => (
                  <li key={key}>
                    <strong>{key.replace(/([A-Z])/g, " $1")}:</strong>
                    <span>{value}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <DescriptionBox description={product.description} />
    </div>
  );
};

export default Product;
