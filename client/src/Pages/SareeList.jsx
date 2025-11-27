import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./CSS/FabricProducts.css"; // ✅ reuse same CSS as PatternProducts

const SareeList = () => {
  const [sarees, setSarees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_BACKEND_URL}/api/sarees`)
      .then((res) => res.json())
      .then((data) => {
        console.log("Sarees API response:", data);
        setSarees(Array.isArray(data.data) ? data.data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching sarees:", err);
        setLoading(false);
      });
  }, []);

  if (loading)
    return (
      <div className="fabric-products loader-container">
        <div className="loader-with-text">
          <div className="loader"></div>
          <p>Loading sarees...</p>
        </div>
      </div>
    );

  if (!sarees.length)
    return (
      <div className="fabric-products">
        <h2>No sarees available</h2>
      </div>
    );

  return (
    <div className="fabric-products-content">
      {/* Breadcrumb */}
      <div className="breadcrumb-container">
        <nav className="breadcrumb-nav">
          <Link to="/" className="breadcrumb-link">
            Home
          </Link>
          <span className="breadcrumb-separator">{">"}</span>
          <span className="breadcrumb-current">Sarees</span>
        </nav>
      </div>

      <div className="fabric-products-list">
        {sarees.map((saree, i) => {
          const isOutOfStock = !saree.inStock;

          return (
            <div key={saree._id || i} className="pattern-product-card">
              <Link
                to={isOutOfStock ? "#" : `/saree/${saree._id}`}
                className={`product-link ${isOutOfStock ? "disabled" : ""}`}
              >
                {/* Image wrapper */}
                <div className="img-wrapper">
                  <img
                    src={saree.images?.front}
                    alt={saree.name}
                    className="product-img"
                  />
                  {isOutOfStock && (
                    <div className="out-of-stock-overlay">Out of Stock</div>
                  )}
                </div>

                {/* Info section */}
                <div className="product-info">
                  <h3
                    className="product-title"
                    title={saree.name.replace(/_/g, " ")}
                  >
                    {saree.name.replace(/_/g, " ")}
                  </h3>

                  {saree.designDetails && (
                    <p className="product-desc">{saree.designDetails}</p>
                  )}

                  {/* ✅ Updated price display logic */}
                  {saree.price > 0 && (
                    <div className="product-price">
                      {saree.originalPrice > 0 &&
                      saree.originalPrice > saree.price ? (
                        <>
                          <span className="original-price">
                            ₹{saree.originalPrice}
                          </span>
                          <span className="discounted-price">
                            ₹{saree.price}
                          </span>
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
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SareeList;
