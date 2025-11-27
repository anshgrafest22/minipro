import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CSS/HomePageProducts.css";
import PatternHero from "../Components/Assets/pattern-hero.jpg";
import SareeHero from "../Components/Assets/saree-hero.jpg";

const HomePage = () => {
  const [patternProducts, setPatternProducts] = useState([]);
  const [sareeProducts, setSareeProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(
          `${process.env.REACT_APP_BACKEND_URL}/api/products/all`
        );
        const data = await res.json();
        const patterns = data.filter((p) => p.type === "pattern");
        const sarees = data.filter((p) => p.type === "saree");

        setPatternProducts(
          patterns.sort(() => 0.5 - Math.random()).slice(0, 6)
        );
        setSareeProducts(sarees.sort(() => 0.5 - Math.random()).slice(0, 6));
      } catch (err) {
        console.error("Error fetching products:", err);
      }
    };
    fetchProducts();
  }, []);

  const handleProductClick = (product) => {
    if (!product.inStock) return;
    navigate(
      product.type === "pattern"
        ? `/product/${product._id}`
        : `/saree/${product._id}`
    );
  };

  const ProductCard = ({ product, isSaree }) => {
    const showDiscount =
      product.originalPrice > 0 && product.originalPrice > product.price;
    const discountPercent = showDiscount
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100
        )
      : 0;

    return (
      <div
        className="homepage-product-card"
        onClick={() => handleProductClick(product)}
        style={{ cursor: product.inStock ? "pointer" : "not-allowed" }}
      >
        <div className="homepage-product-img-wrapper">
          <img
            src={product.images?.front}
            alt={product.name}
            className="homepage-product-img"
          />
          {!product.inStock && (
            <div className="homepage-out-of-stock-overlay">Out of Stock</div>
          )}
        </div>
        <div className="homepage-product-info">
          <h3 className="homepage-product-title">{product.name}</h3>
          <p className="homepage-product-desc">{product.designDetails}</p>

          <div
            className="homepage-product-price"
            style={{ color: isSaree ? "#db2777" : "#4f46e5" }}
          >
            {showDiscount ? (
              <>
                <span className="homepage-original-price">
                  ₹{product.originalPrice}
                </span>
                <span className="homepage-discounted-price">
                  ₹{product.price}
                </span>
                <span className="homepage-discount-percent">
                  ({discountPercent}% off)
                </span>
              </>
            ) : (
              <span className="homepage-discounted-price">
                ₹{product.price}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="homepage-container">
      {/* Hero Section */}
      <div className="hero-image-cards">
        <div
          className="hero-card"
          onClick={() => navigate("/pattern")}
          style={{ backgroundImage: `url(${PatternHero})` }}
        >
          <h2>Explore Patterns</h2>
        </div>
        <div
          className="hero-card"
          onClick={() => navigate("/sarees")}
          style={{ backgroundImage: `url(${SareeHero})` }}
        >
          <h2>Explore Sarees</h2>
        </div>
      </div>

      {/* Patterns Section */}
      <div className="homepage-section">
        <div className="homepage-section-header">
          <h2>Patterns</h2>
        </div>
        <div className="homepage-products-tray">
          {patternProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>

      {/* Sarees Section */}
      <div className="homepage-section">
        <div className="homepage-section-header">
          <h2>Sarees</h2>
        </div>
        <div className="homepage-products-tray">
          {sareeProducts.map((product) => (
            <ProductCard key={product._id} product={product} isSaree />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
