import React, { useEffect, useState } from "react";
import "./ListProduct.css"; // reuse your existing CSS
import bin_icon from "../../assets/bin_icon.svg";
import toggle_icon from "../../assets/toggle_icon.svg";
import toggle_icon_right from "../../assets/toggle_icon_right.svg";

const ListSaree = () => {
  const [sarees, setSarees] = useState([]);

  const fetchSarees = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/sarees`);
      const data = await response.json();
      setSarees(data.data || []);
    } catch (error) {
      console.error("Error fetching sarees:", error);
      alert("Failed to fetch sarees");
    }
  };

  useEffect(() => {
    fetchSarees();
  }, []);

  // Delete saree
  const handleDeleteSaree = async (sareeId) => {
    if (!window.confirm("Are you sure you want to delete this saree?")) return;
    try {
      const response = await fetch(
        `http://localhost:4000/api/sarees/${sareeId}`,
        { method: "DELETE" }
      );
      const data = await response.json();
      if (data.success) {
        setSarees((prev) => prev.filter((s) => s._id !== sareeId));
      } else {
        alert(data.message || "Failed to delete saree");
      }
    } catch (error) {
      alert("Error deleting saree");
    }
  };

  // Toggle inStock
  const handleToggleInStock = async (sareeId) => {
    try {
      const response = await fetch(
        `http://localhost:4000/api/sarees/${sareeId}/toggle-stock`,
        { method: "PATCH" }
      );
      const data = await response.json();
      if (data.success) {
        setSarees((prev) =>
          prev.map((s) =>
            s._id === sareeId ? { ...s, inStock: data.saree.inStock } : s
          )
        );
      } else {
        alert(data.message || "Failed to toggle inStock");
      }
    } catch (error) {
      alert("Error toggling saree stock");
    }
  };

  return (
    <div className="list-product">
      <h1>All Sarees</h1>
      <div className="listproduct-allproducts">
        <div className="listproduct-format-main">
          <p>Name</p>
          <p>Price</p>
          <p>Design Details</p>
          <p>Length</p>
          <p>Images</p>
          <p>Stock</p>
          <p>Delete</p>
        </div>
        <hr />
        {sarees.map((saree) => (
          <div
            key={saree._id}
            className="listproduct-format-main listproduct-format"
          >
            <p>{saree.name}</p>
            <p>₹{saree.price}</p>
            <p className="design-details">{saree.designDetails}</p>
            <p>{saree.length || "N/A"}</p>
            <div className="product-images">
              <img
                className="listproduct-product-icon"
                src={saree.images.front}
                alt={`${saree.name} front`}
                title="Front View"
              />
              <img
                className="listproduct-product-icon"
                src={saree.images.back}
                alt={`${saree.name} back`}
                title="Back View"
              />
            </div>
            <div className="stock-info">
              <img
                src={saree.inStock ? toggle_icon : toggle_icon_right}
                alt="Toggle Stock"
                style={{ cursor: "pointer", width: 32, height: 18 }}
                title={saree.inStock ? "In Stock" : "Out of Stock"}
                onClick={() => handleToggleInStock(saree._id)}
              />
              <span className={saree.inStock ? "in-stock" : "out-of-stock"}>
                {saree.inStock ? "In Stock" : "Out of Stock"}
              </span>
            </div>
            <button
              className="delete-btn"
              onClick={() => handleDeleteSaree(saree._id)}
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
    </div>
  );
};

export default ListSaree;
