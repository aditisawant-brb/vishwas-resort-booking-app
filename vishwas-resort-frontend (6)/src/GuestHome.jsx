import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "./api";
// Import the background image directly so Vite/Webpack can resolve the asset
import bgImage from "./assets/night_time.jpg"; 

export default function GuestHome() {
  const [profile, setProfile] = useState({ firstName: "Guest" });

  useEffect(() => { 
    api("/api/v1/auth/me")
      .then(r => setProfile(r.data))
      .catch(() => {}); 
  }, []);

  return (
    <>
      {/* Apply the background image inline to utilize the imported asset */}
      <main 
        className="guest-home" 
        style={{ 
          backgroundImage: `linear-gradient(rgba(10, 10, 10, 0.8), rgba(5, 5, 5, 0.95)), url(${bgImage})` 
        }}
      >
        <section>
          <p className="eyebrow">STEP 1 OF 4 <span className="line"></span></p>
          <h1>Welcome, <span className="highlight">{profile.firstName?.toUpperCase() || "GUEST"}</span></h1>
          <p className="intro">Let's confirm your details to begin your journey at Vishwas Resort.</p>
          <div className="home-actions">
            <Link to="/guest/details">START A NEW BOOKING</Link>
            <Link className="secondary" to="/guest/my-bookings">VIEW MY BOOKINGS</Link>
          </div>
        </section>
        
        <aside className="home-card">
          <span>✦</span>
          <p>VISHWAS RESORT</p>
          <h2>Nature, comfort<br/>and time well spent.</h2>
          <small>Plan your stay at your own pace.</small>
        </aside>
      </main>
      
      <style>{css}</style>
    </>
  );
}

const css = `
  .guest-home {
    min-height: calc(100vh - 78px);
    width: 100%;
    margin: 0;
    padding: 80px 8%;
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 60px;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    color: #ffffff;
    box-sizing: border-box;
  }
  
  .eyebrow {
    font-size: 11px;
    letter-spacing: 2px;
    color: #dfb76c;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 24px;
  }
  
  .eyebrow .line {
    display: inline-block;
    width: 30px;
    height: 1px;
    background-color: #dfb76c;
  }

  .guest-home h1 {
    font-family: Georgia, serif;
    font-size: clamp(36px, 4vw, 48px);
    line-height: 1.1;
    margin: 0 0 12px 0;
    font-weight: 400;
  }

  .guest-home h1 .highlight {
    text-transform: uppercase;
  }

  .intro {
    max-width: 480px;
    color: #a3a3a3;
    font-size: 15px;
    line-height: 1.6;
    margin-bottom: 40px;
  }

  .home-actions {
    display: flex;
    gap: 16px;
  }

  .home-actions a {
    padding: 14px 24px;
    background: #dfb76c;
    color: #000;
    text-decoration: none;
    font-weight: 600;
    font-size: 12px;
    letter-spacing: 1px;
    border-radius: 6px;
    transition: opacity 0.2s ease;
  }

  .home-actions a:hover {
    opacity: 0.9;
  }

  .home-actions .secondary {
    background: rgba(255, 255, 255, 0.05);
    color: #ffffff;
    border: 1px solid rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(8px);
  }

  .home-card {
    min-height: 320px;
    padding: 40px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    background: rgba(15, 15, 15, 0.55);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.4);
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .home-card span {
    color: #dfb76c;
    font-size: 20px;
    margin-bottom: 12px;
  }

  .home-card p {
    color: #dfb76c;
    letter-spacing: 2px;
    font-size: 12px;
    font-weight: 600;
    margin: 0 0 16px 0;
  }

  .home-card h2 {
    font-family: Georgia, serif;
    font-size: 32px;
    line-height: 1.3;
    margin: 0 0 16px 0;
    font-weight: 400;
  }

  .home-card small {
    color: #a3a3a3;
    font-size: 14px;
  }

  @media(max-width: 900px) {
    .guest-home {
      grid-template-columns: 1fr;
      padding: 60px 5%;
      gap: 50px;
    }
    .home-actions {
      flex-direction: column;
      width: 100%;
    }
    .home-actions a {
      text-align: center;
    }
  }
`;