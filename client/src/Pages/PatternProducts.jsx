import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import "./CSS/FabricProducts.css";

const PatternProducts = () => {
  const { patternName } = useParams();
  const [patternObj, setPatternObj] = useState(null);
  const [allPatterns, setAllPatterns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(
      `${process.env.REACT_APP_BACKEND_URL}/api/patterns/${encodeURIComponent(
        patternName
      )}`
    )
      .then((res) => res.json())
      .then((data) => {
        setPatternObj(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    fetch(`${process.env.REACT_APP_BACKEND_URL}/api/patterns`)
      .then((res) => res.json())
      .then((data) => setAllPatterns(data));

    window.scrollTo(0, 0);
  }, [patternName]);

  useEffect(() => {
    // ✅ Truncate titles to whole words within 3 lines
    const truncateTitles = () => {
      document.querySelectorAll(".product-title").forEach((title) => {
        const lineHeight = parseFloat(getComputedStyle(title).lineHeight);
        const maxLines = 3;
        const maxHeight = lineHeight * maxLines;

        if (title.scrollHeight > maxHeight) {
          let words = title.innerText.split(" ");
          while (words.length > 1 && title.scrollHeight > maxHeight) {
            words.pop();
            title.innerText = words.join(" ") + "...";
          }
        }
      });
    };

    truncateTitles();
    window.addEventListener("resize", truncateTitles);
    return () => window.removeEventListener("resize", truncateTitles);
  }, [patternObj]);

  if (loading) {
    return (
      <div className="fabric-products loader-container">
        <div className="loader-with-text">
          <div className="loader"></div>
          <p>Loading pattern...</p>
        </div>
      </div>
    );
  }

  if (!patternObj) {
    return (
      <div className="fabric-products">
        <h2>Pattern not found.</h2>
      </div>
    );
  }

  const sortedPatterns = [
    ...allPatterns.filter((p) => p.pattern === patternObj.pattern),
    ...allPatterns.filter((p) => p.pattern !== patternObj.pattern),
  ];

  return (
    <div className="fabric-products-tray-layout">
      {/* Left tray */}
      <div className="pattern-tray">
        {sortedPatterns.map((pat) => {
          const isSelected = pat.pattern === patternObj.pattern;
          return (
            <Link
              key={pat._id}
              to={`/pattern/${encodeURIComponent(pat.pattern)}`}
              className={`pattern-tray-item${isSelected ? " selected" : ""}`}
            >
              <img
                src={pat.patternImage}
                alt={pat.pattern}
                className="pattern-tray-img"
              />
              <div className="pattern-tray-label">
                {pat.pattern.replace(/_/g, " ")}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Products */}
      <div className="fabric-products-content">
        <div className="fabric-products-list">
          {patternObj.products.length === 0 ? (
            <p>No products found for this pattern.</p>
          ) : (
            patternObj.products.map((item, i) => {
              const isOutOfStock = !item.inStock;

              // ✅ Price display logic
              const showDiscount =
                item.originalPrice > 0 && item.originalPrice > item.price;
              const discountPercent = showDiscount
                ? Math.round(
                    ((item.originalPrice - item.price) / item.originalPrice) *
                      100
                  )
                : 0;

              return (
                <div key={item._id || i} className="pattern-product-card">
                  <Link
                    to={isOutOfStock ? "#" : `/product/${item._id}`}
                    className={`product-link ${isOutOfStock ? "disabled" : ""}`}
                  >
                    <div className="img-wrapper">
                      <img
                        src={item.images && item.images.front}
                        alt={item.name}
                        className="product-img"
                      />
                      {isOutOfStock && (
                        <div className="out-of-stock-overlay">Out of Stock</div>
                      )}
                    </div>

                    <div className="product-info">
                      <h3
                        className="product-title"
                        title={item.name.replace(/_/g, " ")}
                      >
                        {item.name.replace(/_/g, " ")}
                      </h3>

                      {item.designDetails && (
                        <p className="product-desc">{item.designDetails}</p>
                      )}

                      {item.price > 0 && (
                        <div className="product-price">
                          {showDiscount ? (
                            <>
                              <span className="original-price">
                                ₹{item.originalPrice}
                              </span>
                              <span className="discounted-price">
                                ₹{item.price}
                              </span>
                              <span className="discount-percent">
                                ({discountPercent}% off)
                              </span>
                            </>
                          ) : (
                            <span className="discounted-price">
                              ₹{item.price}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </Link>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default PatternProducts;
