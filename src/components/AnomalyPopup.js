import React from "react";
import "./AnomalyPopup.css";

const AnomalyPopup = ({ message, onClose }) => {
  return (
    <div className="popup-overlay">
      <div className="popup-box">
        <h3>Anomaly Detected</h3>
        <p>{message}</p>
        <button className="popup-btn" onClick={onClose}>OK</button>
      </div>
    </div>
  );
};

export default AnomalyPopup;
