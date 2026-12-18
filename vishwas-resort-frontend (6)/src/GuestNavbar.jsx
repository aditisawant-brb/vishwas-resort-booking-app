// src/GuestNavbar.jsx
import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { api, getToken, logout } from "./api";
import logo from "./assets/logo.jpg"; // Imported the logo from assets folder

function GuestNavbar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [profile, setProfile] = useState({ firstName: "Guest" });

  useEffect(() => {
    const token = getToken();
    
    // GUARD: If no user is logged in, do not make an API call to prevent a 401 error!
    if (!token) {
      setProfile({ firstName: "Guest" });
      return;
    }

    // Call your custom API utility safely
    api("/api/v1/auth/me")
      .then((data) => {
        if (data) {
          setProfile(data); // Your api helper returns JSON directly, not an axios response object!
        }
      })
      .catch((err) => {
        console.warn("Session expired or invalid token. Reverting to Guest mode.");
        localStorage.removeItem("token");
        setProfile({ firstName: "Guest" });
      });
  }, []);

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  // Triggered when user clicks the Logout button
  const handleLogout = async () => {
    closeMenu();
    try {
      await logout(); // Calls backend logout & clears localStorage token + bookingId automatically
    } catch (err) {
      console.error("Server logout failed:", err.message);
    } finally {
      // Direct client back to login screen regardless of network success
      navigate("/guest/login");
    }
  };

  return (
    <>
      <style>{`
        /* 
          Prefixing all classes with 'guest-' ensures these styles 
          NEVER bleed into your Admin or Landing pages! 
        */
        .guest-navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.95rem 3rem;
          background-color: #000000;
          border-bottom: 1px solid rgba(223, 183, 108, 0.15);
          font-family: system-ui, -apple-system, sans-serif;
          position: relative;
          z-index: 1000;
        }

        .guest-navbar-brand {
          display: flex;
          align-items: center;
          gap: 14px;
          text-decoration: none;
        }

        .guest-brand-logo-frame {
          width: 44px;
          height: 44px;
          border: 1px solid rgba(223, 183, 108, 0.4);
          border-radius: 6px;
          padding: 2px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: rgba(255, 255, 255, 0.05);
        }

        .guest-brand-logo {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 4px;
        }

        .guest-brand-name {
          font-family: Georgia, serif;
          font-size: 1.35rem;
          font-weight: 700;
          color: #dfb76c;
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        .guest-navbar-links {
          display: flex;
          list-style: none;
          gap: 2rem;
          margin: 0;
          padding: 0;
          align-items: center;
        }

        .guest-nav-link {
          text-decoration: none;
          color: #ffffff;
          font-weight: 700;
          font-size: 0.85rem;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          padding: 8px 0;
          border-bottom: 2px solid transparent;
          transition: all 0.25s ease;
        }

        .guest-nav-link:hover, .guest-nav-link.active {
          color: #dfb76c;
        }

        .guest-navbar-actions {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .guest-greeting {
          color: #ffffff;
          font-weight: 600;
          font-size: 0.9rem;
          letter-spacing: 0.5px;
        }

        .guest-logout-btn {
          background-color: transparent;
          border: 1px solid #dfb76c;
          border-radius: 6px;
          color: #dfb76c;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          padding: 0.6rem 1.4rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .guest-logout-btn:hover {
          background-color: #dfb76c;
          color: #000000;
          box-shadow: 0 0 15px rgba(223, 183, 108, 0.4);
        }

        .guest-menu-toggle {
          display: none;
          flex-direction: column;
          gap: 6px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
        }

        .guest-menu-toggle span {
          display: block;
          width: 26px;
          height: 2px;
          background-color: #dfb76c;
          border-radius: 1px;
          transition: transform 0.3s ease, opacity 0.3s ease;
        }

        @media (max-width: 1100px) {
          .guest-navbar {
            padding: 0.95rem 2rem;
          }
          
          .guest-menu-toggle { 
            display: flex; 
          }

          .guest-navbar-links {
            display: ${isOpen ? "flex" : "none"};
            flex-direction: column;
            position: absolute;
            top: 100%;
            left: 0;
            width: 100%;
            background-color: #000000;
            border-bottom: 1px solid rgba(223, 183, 108, 0.15);
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.5);
            padding: 2rem 0;
            gap: 1.5rem;
          }

          .guest-nav-link { 
            width: 100%; 
            text-align: center; 
            padding: 10px 0; 
          }

          .guest-navbar-actions { 
            width: 100%; 
            flex-direction: column;
            justify-content: center; 
            margin-top: 1rem; 
            gap: 15px;
          }
          
          .guest-menu-toggle.open span:nth-child(1) { transform: translateY(8px) rotate(45deg); }
          .guest-menu-toggle.open span:nth-child(2) { opacity: 0; }
          .guest-menu-toggle.open span:nth-child(3) { transform: translateY(-8px) rotate(-45deg); }
        }

        @media (max-width: 768px) {
          .guest-navbar { padding: 0.85rem 1.5rem; }
          .guest-navbar-links { padding: 1.5rem 0; gap: 1.25rem; }
          .guest-nav-link { font-size: 0.85rem; }
          .guest-navbar-actions { gap: 12px; }
          .guest-logout-btn { width: 90%; padding: 10px 0; font-size: 0.85rem; }
        }

        @media (max-width: 480px) {
          .guest-navbar { padding: 0.75rem 1.1rem; }
          .guest-navbar-brand { font-size: 0.95rem; }
          .guest-nav-link { font-size: 0.8rem; padding: 8px 0; }
          .guest-navbar-actions button, .guest-navbar-actions a {
            width: 100%; padding: 10px 0; font-size: 0.85rem;
          }
          .guest-logout-btn { width: 100%; }
        }
      `}</style>

      <nav className="guest-navbar">
        <NavLink to="/guest/home" className="guest-navbar-brand" onClick={closeMenu}>
          <div className="guest-brand-logo-frame">
            {/* Rendered using imported logo module rather than a raw static path */}
            <img src={logo} alt="Vishwas Resort Logo" className="guest-brand-logo" />
          </div>
          <span className="guest-brand-name">Vishwas Resort</span>
        </NavLink>

        <button className={`guest-menu-toggle ${isOpen ? "open" : ""}`} onClick={toggleMenu} aria-label="Toggle menu">
          <span></span>
          <span></span>
          <span></span>
        </button>

        <ul className="guest-navbar-links">
          <li>
            <NavLink to="/guest/home" className="guest-nav-link" onClick={closeMenu}>HOME</NavLink>
          </li>
          <li>
            <NavLink to="/guest/details" className="guest-nav-link" onClick={closeMenu}>NEW BOOKING</NavLink>
          </li>
          <li>
            <NavLink to="/guest/my-bookings" className="guest-nav-link" onClick={closeMenu}>MY BOOKINGS</NavLink>
          </li>
          <li>
            <NavLink to="/guest/my-reviews" className="guest-nav-link" onClick={closeMenu}>MY REVIEWS</NavLink>
          </li>
          

          <li className="guest-navbar-actions">
            <span className="guest-greeting">Hi, {profile.firstName || "Guest"}</span>
            {/* Changed from simple NavLink to a functioning button bound to handleLogout */}
            <button className="guest-logout-btn" onClick={handleLogout}>
              LOGOUT
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}

export default GuestNavbar;