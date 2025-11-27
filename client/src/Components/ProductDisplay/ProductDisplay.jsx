import React, { useState } from "react";
import "./ProductDisplay.css";

const ProductDisplay = ({ images, name }) => {
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);

  return (
    <div className="productdisplay">
      {/* Main Image */}
      <div className="productdisplay-img">
        <img
          className="productdisplay-main-img"
          src={images[selectedImgIdx]}
          alt={name + " view " + selectedImgIdx}
        />
      </div>

      {/* Thumbnails */}
      {images && images.length > 1 && (
        <div className="productdisplay-thumbnails">
          {images.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt={name + " view " + idx}
              onClick={() => setSelectedImgIdx(idx)}
              className={`thumbnail ${
                selectedImgIdx === idx ? "selected" : ""
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductDisplay;
