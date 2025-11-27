import React, { useState, useEffect } from "react";
import "./PatternManager.css";
import upload_area from "../../assets/upload_area.svg";

const PatternManager = () => {
  const [patterns, setPatterns] = useState([]);
  const [selectedPattern, setSelectedPattern] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    designDetails: "",
    description: "",
    sizes: ["S", "M", "L", "XL"],
    inStock: true,
    category: "", // ✅ empty string instead of "kurta"
    productDetails: {
      materialComposition: "",
      sleeveType: "",
      length: "",
      neckStyle: "",
      pattern: "",
      style: "",
      countryOfOrigin: "India",
    },
  });
  const [images, setImages] = useState({
    frontImage: null,
    backImage: null,
  });

  useEffect(() => {
    fetchPatterns();
  }, []);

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

  const imageHandler = (e, type) => {
    setImages({
      ...images,
      [type]: e.target.files[0],
    });
  };

  const changeHandler = (e) => {
    const { name, value } = e.target;
    setNewProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const changeProductDetailsHandler = (e) => {
    const { name, value } = e.target;
    setNewProduct((prev) => ({
      ...prev,
      productDetails: {
        ...prev.productDetails,
        [name]: value,
      },
    }));
  };

  const addProductToPattern = async () => {
    try {
      if (!selectedPattern) {
        alert("Please select a pattern first");
        return;
      }
      if (!images.frontImage || !images.backImage) {
        alert("Please upload both front and back images");
        return;
      }

      const formData = new FormData();

      const productData = {
        name: newProduct.name,
        price: parseFloat(newProduct.price),
        designDetails: newProduct.designDetails,
        description: newProduct.description,
        sizes: newProduct.sizes,
        inStock: true,
        category: newProduct.category, // ✅ send category to backend
        productDetails: newProduct.productDetails,
      };

      formData.append("product", JSON.stringify(productData));
      formData.append("frontImage", images.frontImage);
      formData.append("backImage", images.backImage);

      const response = await fetch(
        `http://localhost:4000/api/patterns/${selectedPattern._id}/products`,
        { method: "POST", body: formData }
      );

      const data = await response.json();

      if (data.success) {
        alert("Product added successfully!");
        fetchPatterns();

        // Reset form
        setNewProduct({
          name: "",
          price: "",
          designDetails: "",
          description: "",
          sizes: ["S", "M", "L", "XL"],
          inStock: true,
          category: "", // ✅ reset back to empty string
          productDetails: {
            materialComposition: "",
            sleeveType: "",
            length: "",
            neckStyle: "",
            pattern: "",
            style: "",
            countryOfOrigin: "India",
          },
        });
        setImages({ frontImage: null, backImage: null });
      } else {
        alert(data.message || "Failed to add product");
      }
    } catch (error) {
      console.error("Error adding product:", error);
      alert("Failed to add product. Please try again.");
    }
  };

  return (
    <div className="pattern-manager">
      <div className="pattern-selector">
        <h2>Select Pattern</h2>
        <div className="patterns-grid">
          {patterns.map((pattern) => (
            <div
              key={pattern._id}
              className={`pattern-card ${
                selectedPattern?._id === pattern._id ? "selected" : ""
              }`}
              onClick={() => setSelectedPattern(pattern)}
            >
              <img
                src={pattern.patternImage}
                alt={pattern.pattern}
                className="pattern-thumbnail"
              />
              <div className="pattern-info">
                <h3>{pattern.pattern}</h3>
                <p>{pattern.products.length} products</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedPattern && (
        <div className="add-product-form">
          <h2>Add Product to {selectedPattern.pattern}</h2>

          <div className="addproduct-itemfield">
            <p>Product Name</p>
            <input
              value={newProduct.name}
              onChange={changeHandler}
              type="text"
              name="name"
              placeholder="Product name"
            />
          </div>

          <div className="addproduct-itemfield">
            <p>Price</p>
            <input
              value={newProduct.price}
              onChange={changeHandler}
              type="number"
              name="price"
              placeholder="Price"
            />
          </div>

          <div className="addproduct-itemfield">
            <p>Design Details</p>
            <textarea
              value={newProduct.designDetails}
              onChange={changeHandler}
              name="designDetails"
              placeholder="Enter design details"
              className="design-details-textarea"
            />
          </div>

          <div className="addproduct-itemfield">
            <p>Description</p>
            <textarea
              value={newProduct.description}
              onChange={changeHandler}
              name="description"
              placeholder="Enter product description"
              className="design-details-textarea"
            />
          </div>

          {/* ✅ Category Dropdown */}
          <div className="addproduct-itemfield">
            <p>Category</p>
            <select
              name="category"
              value={newProduct.category}
              onChange={changeHandler}
            >
              <option value="">Select Category</option> {/* empty default */}
              <option value="kurta">Kurta</option>
              <option value="top">Top</option>
              <option value="couple combo">Couple</option>
              <option value="mother daughter combotop">Mother Daughter</option>
              <option value="family combo">Family</option>
            </select>
          </div>

          {/* Product Details Inputs */}
          {[
            { label: "Material Composition", name: "materialComposition" },
            { label: "Sleeve Type", name: "sleeveType" },
            { label: "Length", name: "length" },
            { label: "Neck Style", name: "neckStyle" },
            { label: "Pattern", name: "pattern" },
            { label: "Style", name: "style" },
            { label: "Country of Origin", name: "countryOfOrigin" },
          ].map((field) => (
            <div className="addproduct-itemfield" key={field.name}>
              <p>{field.label}</p>
              <input
                value={newProduct.productDetails[field.name]}
                onChange={changeProductDetailsHandler}
                type="text"
                name={field.name}
                placeholder={field.label}
              />
            </div>
          ))}

          {/* Images */}
          <div className="addproduct-images">
            <div className="image-upload">
              <p>Front Image</p>
              <label htmlFor="front-image">
                <img
                  src={
                    images.frontImage
                      ? URL.createObjectURL(images.frontImage)
                      : upload_area
                  }
                  className="addproduct-thumbnail-img"
                  alt=""
                />
              </label>
              <input
                onChange={(e) => imageHandler(e, "frontImage")}
                type="file"
                id="front-image"
                hidden
              />
            </div>

            <div className="image-upload">
              <p>Back Image</p>
              <label htmlFor="back-image">
                <img
                  src={
                    images.backImage
                      ? URL.createObjectURL(images.backImage)
                      : upload_area
                  }
                  className="addproduct-thumbnail-img"
                  alt=""
                />
              </label>
              <input
                onChange={(e) => imageHandler(e, "backImage")}
                type="file"
                id="back-image"
                hidden
              />
            </div>
          </div>

          <button onClick={addProductToPattern} className="addproduct-btn">
            ADD PRODUCT
          </button>
        </div>
      )}
    </div>
  );
};

export default PatternManager;
