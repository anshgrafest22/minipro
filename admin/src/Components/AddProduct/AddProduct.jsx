import React, { useState } from "react";
import "./AddProduct.css";
import upload_area from "../../assets/upload_area.svg";

const AddProduct = () => {
  const [images, setImages] = useState({
    frontImage: null,
    backImage: null,
    patternImage: null,
  });

  const [productDetails, setProductDetails] = useState({
    pattern: "",
    name: "",
    price: "",
    originalPrice: "",
    designDetails: "",
    description: "",
    sizes: ["S", "M", "L", "XL"],
    category: "", // ✅ added category with default empty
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

  const imageHandler = (e, type) => {
    setImages({
      ...images,
      [type]: e.target.files[0],
    });
  };

  const changeHandler = (e) => {
    const { name, value } = e.target;
    setProductDetails((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const changeProductDetailsHandler = (e) => {
    const { name, value } = e.target;
    setProductDetails((prev) => ({
      ...prev,
      productDetails: {
        ...prev.productDetails,
        [name]: value,
      },
    }));
  };

  const Add_Product = async () => {
    try {
      if (!images.patternImage || !images.frontImage || !images.backImage) {
        alert("Please upload all required images");
        return;
      }

      // Create form data
      const formData = new FormData();
      formData.append("pattern", productDetails.pattern);
      formData.append("patternImage", images.patternImage);

      // Product data with new fields
      const productData = {
        name: productDetails.name,
        price: parseFloat(productDetails.price),
        originalPrice: productDetails.originalPrice
          ? parseFloat(productDetails.originalPrice)
          : 0,
        designDetails: productDetails.designDetails,
        description: productDetails.description,
        category: productDetails.category, // ✅ include category
        productDetails: productDetails.productDetails,
        sizes: productDetails.sizes,
        inStock: true,
      };

      formData.append("products[0]", JSON.stringify(productData));
      formData.append("product0Front", images.frontImage);
      formData.append("product0Back", images.backImage);

      // Send to backend
      const response = await fetch("http://localhost:4000/api/patterns", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        alert("Pattern and product added successfully!");
        setProductDetails({
          pattern: "",
          name: "",
          price: "",
          originalPrice: "", // ✅ reset
          designDetails: "",
          description: "",
          sizes: ["S", "M", "L", "XL"],
          category: "",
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

        setImages({ frontImage: null, backImage: null, patternImage: null });
      } else {
        alert(data.message || "Failed to add product");
      }
    } catch (error) {
      console.error("Error adding product:", error);
      alert("Failed to add product. Please try again.");
    }
  };

  return (
    <div className="add-product">
      <div className="addproduct-itemfield">
        <p>Pattern Name</p>
        <input
          value={productDetails.pattern}
          onChange={changeHandler}
          type="text"
          name="pattern"
          placeholder="Pattern name"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Product Name</p>
        <input
          value={productDetails.name}
          onChange={changeHandler}
          type="text"
          name="name"
          placeholder="Product name"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Price</p>
        <input
          value={productDetails.price}
          onChange={changeHandler}
          type="number"
          name="price"
          placeholder="Price"
        />
      </div>
      <div className="addproduct-itemfield">
        <p>Original Price (optional)</p>
        <input
          value={productDetails.originalPrice || ""}
          onChange={changeHandler}
          type="number"
          name="originalPrice"
          placeholder="Original price"
        />
      </div>
      <div className="addproduct-itemfield">
        <p>Design Details</p>
        <textarea
          value={productDetails.designDetails}
          onChange={changeHandler}
          name="designDetails"
          placeholder="Enter design details"
          className="design-details-textarea"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Description</p>
        <textarea
          value={productDetails.description}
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
          value={productDetails.category}
          onChange={changeHandler}
        >
          <option value="">Select Category</option>
          <option value="kurta">Kurta</option>
          <option value="top">Top</option>
          <option value="couple combo">Couple</option>
          <option value="mother daughter combo">Mother Daughter</option>
          <option value="family combo">Family</option>
        </select>
      </div>

      {/* Product Details Fields */}
      <div className="addproduct-itemfield">
        <p>Material Composition</p>
        <input
          value={productDetails.productDetails.materialComposition}
          onChange={changeProductDetailsHandler}
          type="text"
          name="materialComposition"
          placeholder="Material Composition"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Sleeve Type</p>
        <input
          value={productDetails.productDetails.sleeveType}
          onChange={changeProductDetailsHandler}
          type="text"
          name="sleeveType"
          placeholder="Sleeve Type"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Length</p>
        <input
          value={productDetails.productDetails.length}
          onChange={changeProductDetailsHandler}
          type="text"
          name="length"
          placeholder="Length"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Neck Style</p>
        <input
          value={productDetails.productDetails.neckStyle}
          onChange={changeProductDetailsHandler}
          type="text"
          name="neckStyle"
          placeholder="Neck Style"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Pattern</p>
        <input
          value={productDetails.productDetails.pattern}
          onChange={changeProductDetailsHandler}
          type="text"
          name="pattern"
          placeholder="Pattern"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Style</p>
        <input
          value={productDetails.productDetails.style}
          onChange={changeProductDetailsHandler}
          type="text"
          name="style"
          placeholder="Style"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Country of Origin</p>
        <input
          value={productDetails.productDetails.countryOfOrigin}
          onChange={changeProductDetailsHandler}
          type="text"
          name="countryOfOrigin"
          placeholder="Country of Origin"
        />
      </div>

      {/* Image Uploads */}
      <div className="addproduct-images">
        <div className="image-upload">
          <p>Pattern Image</p>
          <label htmlFor="pattern-image">
            <img
              src={
                images.patternImage
                  ? URL.createObjectURL(images.patternImage)
                  : upload_area
              }
              className="addproduct-thumbnail-img"
              alt=""
            />
          </label>
          <input
            onChange={(e) => imageHandler(e, "patternImage")}
            type="file"
            id="pattern-image"
            hidden
          />
        </div>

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

      <button onClick={Add_Product} className="addproduct-btn">
        ADD PRODUCT
      </button>
    </div>
  );
};

export default AddProduct;
