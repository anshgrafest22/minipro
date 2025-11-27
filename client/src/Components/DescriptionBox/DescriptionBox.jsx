import React from "react";
import "./DescriptionBox.css";

const DescriptionBox = ({ description }) => {
  // If backend provides description, split by newline and render paragraphs.
  // Otherwise fallback to original static content.
  const hasBackendDescription =
    typeof description === "string" && description.trim().length > 0;

  return (
    <div className="descriptionbox">
      <div className="descriptionbox-navigator">
        <div className="descriptionbox-nav-box">Description</div>
      </div>

      <div className="descriptionbox-description">
        {hasBackendDescription ? (
          // split into paragraphs on double newlines or single newline
          description
            .split(/\n\s*\n|\\n\\n|\\r\\n\\r\\n|\\r\\r/) // handle different newline styles
            .map((para, idx) => (
              <p key={idx}>
                {para.split(/\r\n|\n|\r/).map((line, i) =>
                  i ? (
                    <span key={i}>
                      <br />
                      {line}
                    </span>
                  ) : (
                    line
                  )
                )}
              </p>
            ))
        ) : (
          <>
            <p>
              An e-commerce website is an online platform that facilitates
              buying and selling of products or services over the internet and
              serves as a virtual marketplace where businesses and individuals
              showcase their products, interact with customers, and conduct
              transactions without the need for a physical presence.
            </p>
            <p>
              E-commerce websites typically display products or services with
              detailed descriptions, images, prices, and available variants
              (e.g., sizes, colors). Each product usually has its own page with
              relevant information.
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default DescriptionBox;
