import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CSS/PatternSelection.css";

const PatternSelection = () => {
  const navigate = useNavigate();
  const [patterns, setPatterns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`${process.env.REACT_APP_BACKEND_URL}/api/patterns`)
      .then((res) => res.json())
      .then((data) => {
        // Shuffle array
        const shuffled = data.sort(() => Math.random() - 0.5);
        setPatterns(shuffled);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="pattern-selection loader-container">
        <div className="loader-with-text">
          <div className="loader"></div>
          <p>Loading patterns...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pattern-selection">
      <h2 className="title">✨ Select Your Pattern ✨</h2>
      <div className="pattern-options">
        {patterns.map((patternObj, idx) => (
          <div
            className="pattern-card"
            key={patternObj._id || idx}
            onClick={() =>
              navigate(`/pattern/${encodeURIComponent(patternObj.pattern)}`)
            }
          >
            <div className="image-wrapper">
              <img
                src={patternObj.patternImage}
                alt={patternObj.pattern}
                className="pattern-img"
              />
            </div>
            <div className="pattern-info">
              <span className="pattern-name">
                {patternObj.pattern.replace(/_/g, " ")}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PatternSelection;
