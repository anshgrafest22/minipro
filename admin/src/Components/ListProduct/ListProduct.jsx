import React, { useEffect, useState } from "react";
import "./ListProduct.css";
import bin_icon from "../../assets/bin_icon.svg";
import toggle_icon from "../../assets/toggle_icon.svg";
import toggle_icon_right from "../../assets/toggle_icon_right.svg";

const ListProduct = () => {
  const [patterns, setPatterns] = useState([]);
  const [expandedPattern, setExpandedPattern] = useState(null);

  const fetchPatterns = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/patterns");
      const data = await response.json();
      setPatterns(data);
    } catch (error) {
      console.error("Error fetching patterns:", error);
      alert("Failed to fetch patterns");
    }
  };

  useEffect(() => {
    fetchPatterns();
  }, []);

  const togglePattern = (patternId) => {
    if (expandedPattern === patternId) {
      setExpandedPattern(null);
    } else {
      setExpandedPattern(patternId);
    }
  };

  // Delete product handler
  const handleDeleteProduct = async (patternId, productId) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;
    try {
      const response = await fetch(
        `http://localhost:4000/api/patterns/${patternId}/products/${productId}`,
        {
          method: "DELETE",
        }
      );
      const data = await response.json();
      if (data.success) {
        setPatterns((prev) =>
          prev.map((p) =>
            p._id === patternId
              ? {
                  ...p,
                  products: p.products.filter((prod) => prod._id !== productId),
                }
              : p
          )
        );
      } else {
        alert(data.message || "Failed to delete product");
      }
    } catch (error) {
      alert("Error deleting product");
    }
  };

  // Toggle inStock handler
  const handleToggleInStock = async (patternId, productId) => {
    try {
      const response = await fetch(
        `http://localhost:4000/api/patterns/${patternId}/products/${productId}/toggle-instock`,
        {
          method: "PATCH",
        }
      );
      const data = await response.json();
      if (data.success) {
        setPatterns((prev) =>
          prev.map((p) =>
            p._id === patternId
              ? {
                  ...p,
                  products: p.products.map((prod) =>
                    prod._id === productId
                      ? { ...prod, inStock: data.product.inStock }
                      : prod
                  ),
                }
              : p
          )
        );
      } else {
        alert(data.message || "Failed to toggle inStock");
      }
    } catch (error) {
      alert("Error toggling inStock");
    }
  };

  return (
    <div className="list-product">
      <h1>All Products by Pattern</h1>
      <div className="listproduct-allproducts">
        {patterns.map((pattern) => (
          <div key={pattern._id} className="pattern-section">
            <div
              className="pattern-header"
              onClick={() => togglePattern(pattern._id)}
            >
              <div className="pattern-info">
                <img
                  className="pattern-image"
                  src={pattern.patternImage}
                  alt={pattern.pattern}
                />
                <h2>{pattern.pattern}</h2>
                <span className="product-count">
                  {pattern.products.length} products
                </span>
              </div>
              <span
                className={`expand-icon ${
                  expandedPattern === pattern._id ? "expanded" : ""
                }`}
              >
                ▼
              </span>
            </div>

            {expandedPattern === pattern._id && (
              <div className="pattern-products">
                <div className="listproduct-format-main">
                  <p>Name</p>
                  <p>Price</p>
                  <p>Sizes Available</p>
                  <p>Design Details</p>
                  <p>Images</p>
                  <p>Stock</p>
                  <p>Delete</p>
                </div>
                <hr />
                {pattern.products.map((product) => (
                  <div
                    key={product._id}
                    className="listproduct-format-main listproduct-format"
                  >
                    <p>{product.name}</p>
                    <p>₹{product.price}</p>
                    <p>
                      {Array.isArray(product.sizes)
                        ? product.sizes.join(", ")
                        : "N/A"}
                    </p>
                    <p className="design-details">{product.designDetails}</p>
                    <div className="product-images">
                      <img
                        className="listproduct-product-icon"
                        src={product.images.front}
                        alt={`${product.name} front`}
                        title="Front View"
                      />
                    </div>
                    <div className="stock-info">
                      <img
                        src={product.inStock ? toggle_icon : toggle_icon_right}
                        alt="Toggle Stock"
                        style={{ cursor: "pointer", width: 32, height: 18 }}
                        title={product.inStock ? "In Stock" : "Out of Stock"}
                        onClick={() =>
                          handleToggleInStock(pattern._id, product._id)
                        }
                      />
                      <span
                        className={
                          product.inStock ? "in-stock" : "out-of-stock"
                        }
                      >
                        {product.inStock ? "In Stock" : "Out of Stock"}
                      </span>
                    </div>
                    <button
                      className="delete-btn"
                      onClick={() =>
                        handleDeleteProduct(pattern._id, product._id)
                      }
                    >
                      <img
                        src={bin_icon}
                        alt="Delete"
                        style={{ width: 24, height: 24 }}
                      />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ListProduct;
