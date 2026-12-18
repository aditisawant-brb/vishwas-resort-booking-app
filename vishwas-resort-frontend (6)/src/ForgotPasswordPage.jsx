import React, { useState } from "react";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import nightImg from "./assets/night_time.jpg"; // Keeping the night_time photo[cite: 2]

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 🚀 BACKEND INTEGRATION POINT
      // Replace the placeholder block below with your actual API call:
      // const response = await axios.post("http://localhost:8080/api/auth/forgot-password", { email });
      
      console.log("Requesting password reset for:", email);
      alert("Reset request processed! (Connect your backend endpoint here)");
      
    } catch (error) {
      console.error("Password reset error:", error);
      alert("Failed to request password link. Please check the email address.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="d-flex align-items-center justify-content-center min-vh-100" 
      style={{ 
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.65)), url(${nightImg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        padding: "20px" 
      }}
    >
      <div 
        className="w-100" 
        style={{ 
          maxWidth: "450px", 
          backgroundColor: "rgba(255, 255, 255, 0.95)", 
          backdropFilter: "blur(10px)",
          padding: "40px", 
          borderRadius: "12px", 
          boxShadow: "0 15px 35px rgba(0, 0, 0, 0.3)" 
        }}
      >
        <div className="text-center mb-4">
          <h2 style={{ fontFamily: "'Playfair Display', serif", color: "#1A331E", fontWeight: "700" }}>
            Recover Password
          </h2>
          <p style={{ fontFamily: "'Montserrat', sans-serif", color: "#555555", fontSize: "0.9rem" }}>
            Enter your email to receive a recovery link
          </p>
        </div>

        <form onSubmit={handleReset}>
          <div className="mb-4">
            <label className="form-label" style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.85rem", fontWeight: "600", color: "#1A331E" }}>Email Address</label>
            <input 
              type="email" 
              className="form-control" 
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <button 
            type="submit" 
            className="btn w-100" 
            disabled={loading}
            style={{ 
              backgroundColor: "#1A331E", 
              color: "#FFFFFF", 
              fontWeight: "600", 
              fontFamily: "'Montserrat', sans-serif",
              letterSpacing: "0.5px",
              padding: "12px",
              transition: "all 0.3s ease"
            }}
          >
            {loading ? "SENDING LINK..." : "SEND RESET LINK"}
          </button>
        </form>

        <div className="text-center mt-4">
          <Link 
            to="/guest/login" 
            style={{ 
              fontFamily: "'Montserrat', sans-serif", 
              fontSize: "0.9rem", 
              color: "#1A331E", 
              fontWeight: "600", 
              textDecoration: "none" 
            }}
          >
            ← Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;