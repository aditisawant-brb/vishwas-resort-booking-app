import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { api } from "./api";
import "bootstrap/dist/css/bootstrap.min.css";
import nightImg from "./assets/night_time.jpg"; // Keeping the night_time photo[cite: 2]

function CustomerRegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api("/api/auth/register", { method: "POST", body: JSON.stringify({ name, email, password, phone, aadhaarNumber, address }) });
      alert("Registration complete. Please log in.");
      navigate("/guest/login");
      
    } catch (error) {
      console.error("Registration error:", error);
      alert(error.message || "Failed to register. Please try again.");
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
            Join Vishwas Resort
          </h2>
          <p style={{ fontFamily: "'Montserrat', sans-serif", color: "#555555", fontSize: "0.9rem" }}>
            Create an account to manage your escape
          </p>
        </div>

        <form onSubmit={handleRegister}>
          <div className="mb-3">
            <label className="form-label" style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.85rem", fontWeight: "600", color: "#1A331E" }}>Full Name</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Your Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required 
            />
          </div>

          <div className="mb-3">
            <label className="form-label" style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.85rem", fontWeight: "600", color: "#1A331E" }}>Mobile Number</label>
            <input type="tel" className="form-control" placeholder="Mobile number" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </div>

          <div className="mb-3">
            <label className="form-label" style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.85rem", fontWeight: "600", color: "#1A331E" }}>Aadhaar Number <span style={{ fontWeight: 400, color: "#888" }}>(optional)</span></label>
            <input type="text" className="form-control" placeholder="Aadhaar number" value={aadhaarNumber} onChange={(e) => setAadhaarNumber(e.target.value)} />
          </div>

          <div className="mb-3">
            <label className="form-label" style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.85rem", fontWeight: "600", color: "#1A331E" }}>Address</label>
            <textarea className="form-control" placeholder="Your complete address" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>

          <div className="mb-3">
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

          <div className="mb-4">
            <label className="form-label" style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.85rem", fontWeight: "600", color: "#1A331E" }}>Password</label>
            <input 
              type="password" 
              className="form-control" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            {loading ? "CREATING ACCOUNT..." : "REGISTER"}
          </button>
        </form>

        <div className="text-center mt-4">
          <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.9rem", color: "#555" }}>
            Already have an account?{" "}
            <Link to="/guest/login" style={{ color: "#1A331E", fontWeight: "600", textDecoration: "none" }}>
              Login Here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default CustomerRegisterPage;
