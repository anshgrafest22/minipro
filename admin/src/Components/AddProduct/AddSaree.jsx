import React, { useState } from "react";
import "./AddProduct.css";
import upload_area from "../../assets/upload_area.svg";

const AddSaree = () => {
  const [images, setImages] = useState({
    frontImage: null,
    backImage: null,
    sideImage: null, // ✅ New
  });

  const [sareeDetails, setSareeDetails] = useState({
    name: "",
    price: "",
    originalPrice: "",
    designDetails: "",
    materialComposition: "",
    length: "",
    countryOfOrigin: "India",
    description: "",
    inStock: true,
  });

  const imageHandler = (e, type) => {
    setImages({
      ...images,
      [type]: e.target.files[0],
    });
  };

  const changeHandler = (e) => {
    const { name, value } = e.target;
    setSareeDetails((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const Add_Saree = async () => {
    try {
      if (!images.frontImage || !images.backImage || !images.sideImage) {
        alert("Please upload front, back, and side images.");
        return;
      }

      const formData = new FormData();
      formData.append("name", sareeDetails.name);
      formData.append("price", parseFloat(sareeDetails.price));
      formData.append(
        "originalPrice",
        sareeDetails.originalPrice ? parseFloat(sareeDetails.originalPrice) : 0
      );

      formData.append("designDetails", sareeDetails.designDetails);
      formData.append("materialComposition", sareeDetails.materialComposition);
      formData.append("length", sareeDetails.length);
      formData.append("countryOfOrigin", sareeDetails.countryOfOrigin);
      formData.append("description", sareeDetails.description);
      formData.append("inStock", sareeDetails.inStock);

      // ✅ Append images
      formData.append("front", images.frontImage);
      formData.append("back", images.backImage);
      formData.append("side", images.sideImage);

      const response = await fetch(`http://localhost:4000/api/sarees`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        alert("Saree added successfully!");
        setSareeDetails({
          name: "",
          price: "",
          originalPrice: "", // ✅ Reset this too
          designDetails: "",
          materialComposition: "",
          length: "",
          countryOfOrigin: "India",
          description: "",
          inStock: true,
        });

        setImages({ frontImage: null, backImage: null, sideImage: null });
      } else {
        alert(data.message || "Failed to add saree");
      }
    } catch (error) {
      console.error("Error adding saree:", error);
      alert("Failed to add saree. Please try again.");
    }
  };

  return (
    <div className="add-product">
      {/* Product Fields */}
      <div className="addproduct-itemfield">
        <p>Product Name</p>
        <input
          value={sareeDetails.name}
          onChange={changeHandler}
          type="text"
          name="name"
          placeholder="Product name"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Price</p>
        <input
          value={sareeDetails.price}
          onChange={changeHandler}
          type="number"
          name="price"
          placeholder="Price"
        />
      </div>
      <div className="addproduct-itemfield">
        <p>Original Price (optional)</p>
        <input
          value={sareeDetails.originalPrice || ""}
          onChange={changeHandler}
          type="number"
          name="originalPrice"
          placeholder="Original price"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Design Details</p>
        <textarea
          value={sareeDetails.designDetails}
          onChange={changeHandler}
          name="designDetails"
          placeholder="Enter design details"
          className="design-details-textarea"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Material Composition</p>
        <input
          value={sareeDetails.materialComposition}
          onChange={changeHandler}
          type="text"
          name="materialComposition"
          placeholder="Material Composition"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Length</p>
        <input
          value={sareeDetails.length}
          onChange={changeHandler}
          type="text"
          name="length"
          placeholder="Length"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Country of Origin</p>
        <input
          value={sareeDetails.countryOfOrigin}
          onChange={changeHandler}
          type="text"
          name="countryOfOrigin"
          placeholder="Country of Origin"
        />
      </div>

      <div className="addproduct-itemfield">
        <p>Description</p>
        <textarea
          value={sareeDetails.description}
          onChange={changeHandler}
          name="description"
          placeholder="Enter product description"
          className="design-details-textarea"
        />
      </div>

      {/* Image Uploads */}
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

        <div className="image-upload">
          <p>Side Image</p>
          <label htmlFor="side-image">
            <img
              src={
                images.sideImage
                  ? URL.createObjectURL(images.sideImage)
                  : upload_area
              }
              className="addproduct-thumbnail-img"
              alt=""
            />
          </label>
          <input
            onChange={(e) => imageHandler(e, "sideImage")}
            type="file"
            id="side-image"
            hidden
          />
        </div>
      </div>

      <button onClick={Add_Saree} className="addproduct-btn">
        ADD SAREE
      </button>
    </div>
  );
};

export default AddSaree;
