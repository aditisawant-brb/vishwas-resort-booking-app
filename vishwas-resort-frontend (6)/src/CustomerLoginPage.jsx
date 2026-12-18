import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api';
import bgImage from './assets/night_time.jpg';

const CustomerLoginPage = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const data = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem('token', data.token);
      navigate('/guest/details', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to log in.');
    }
  };

  return (
    <>
      <style>
        {`
          * {
            box-sizing: border-box;
          }

          html, body, #root {
            width: 100%;
            min-height: 100%;
            margin: 0;
            padding: 0;
          }

          body {
            overflow-x: hidden;
            font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          }

          @keyframes slideInLeft {
            from { opacity: 0; transform: translateX(-80px); }
            to { opacity: 1; transform: translateX(0); }
          }

          @keyframes slideInRight {
            from { opacity: 0; transform: translateX(80px); }
            to { opacity: 1; transform: translateX(0); }
          }

          /* ==============================
             MAIN WRAPPER & CONTAINER
          ============================== */
          
          .login-page-wrapper {
            min-height: 100vh;
            min-height: 100dvh;
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            background-image: linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url(${bgImage});
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            padding: 20px;
          }

          .content-container {
            width: 100%;
            max-width: 1200px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 60px;
          }

          /* ==============================
             HERO SECTION (Hidden on Mobile)
          ============================== */
          
          .hero-section {
  width: 50%;
  opacity: 0;
  animation: slideInLeft 0.9s cubic-bezier(0.25, 1, 0.5, 1) forwards;
  
  /* Forcefully strip out the unwanted daytime background */
  background: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
  border: none !important;
}

          .hero-title {
            margin: 0;
            color: #ffffff;
            font-family: Georgia, serif;
            font-size: clamp(3rem, 4vw, 4.2rem);
            line-height: 1.25;
            text-shadow: 0 4px 24px rgba(0, 0, 0, 0.8), 0 2px 8px rgba(0, 0, 0, 0.6);
          }

          /* ==============================
             GLASS PANEL & FORM
          ============================== */
          
          .glass-panel {
            width: 50%;
            max-width: 450px;
            padding: 36px;
            background: rgba(15, 25, 20, 0.65);
            backdrop-filter: blur(18px);
            -webkit-backdrop-filter: blur(18px);
            border: 1px solid rgba(255, 255, 255, 0.16);
            border-radius: 30px;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.08);
            color: #ffffff;
            opacity: 0;
            animation: slideInRight 0.9s cubic-bezier(0.25, 1, 0.5, 1) forwards;
          }

          .form-header {
            text-align: center;
            margin-bottom: 24px;
          }

          .form-title {
            margin: 0 0 8px 0;
            color: #eaddc4;
            font-family: Georgia, serif;
            font-size: 27px;
            line-height: 1.2;
          }

          .form-subtitle {
            margin: 0;
            color: #d1d5db;
            font-size: 14px;
            line-height: 1.45;
          }

          .login-form {
            display: flex;
            flex-direction: column;
            gap: 18px;
          }

          .input-group {
            display: flex;
            flex-direction: column;
            width: 100%;
          }

          .input-label {
            margin: 0 0 7px 4px;
            color: #f3f4f6;
            font-size: 13px;
            font-weight: 600;
          }

          .form-input {
            width: 100%;
            min-height: 48px;
            padding: 11px 14px;
            background: rgba(0, 0, 0, 0.25);
            border: 1px solid rgba(191, 162, 104, 0.5);
            border-radius: 9px;
            color: #ffffff;
            font-family: inherit;
            font-size: 16px;
            outline: none;
            transition: all 0.2s ease;
          }

          .form-input::placeholder { color: #9ca3af; }
          .form-input:focus {
            border-color: #eaddc4;
            background: rgba(0, 0, 0, 0.4);
            box-shadow: 0 0 0 3px rgba(234, 221, 196, 0.1);
          }

          .form-options {
            display: flex;
            align-items: center;
            justify-content: space-between;
          }

          .remember-me {
            display: flex;
            align-items: center;
            cursor: pointer;
          }

          .checkbox-input {
            width: 17px;
            height: 17px;
            margin: 0;
            cursor: pointer;
            accent-color: #4ade80;
          }

          .checkbox-label {
            margin-left: 8px;
            color: #d1d5db;
            font-size: 12px;
            font-weight: 500;
          }

          .forgot-password {
            color: #eaddc4;
            font-size: 12px;
            font-weight: 500;
            cursor: pointer;
            transition: color 0.2s ease;
          }

          .forgot-password:hover {
            color: #ffffff;
            text-decoration: underline;
          }

          .submit-btn {
            width: 100%;
            min-height: 50px;
            margin-top: 4px;
            background-color: #3b5c45;
            color: #ffffff;
            border: none;
            border-radius: 9999px;
            font-size: 14px;
            font-weight: 700;
            letter-spacing: 0.08em;
            cursor: pointer;
            box-shadow: 0 5px 10px rgba(0, 0, 0, 0.25);
            transition: all 0.2s ease;
          }

          .submit-btn:hover { background-color: #2a4533; }
          .submit-btn:active { transform: scale(0.98); }

          .error-message {
            margin: 0;
            color: #ffb4b4;
            font-size: 13px;
            text-align: center;
          }

          .create-account-container {
            display: flex;
            align-items: center;
            justify-content: center;
            flex-wrap: wrap;
            gap: 9px;
            margin-top: 18px;
          }

          .create-account-text {
            color: #d1d5db;
            font-size: 12px;
            font-weight: 500;
          }

          .create-account-btn {
            padding: 7px 14px;
            color: #ffffff;
            background: transparent;
            border: 1px solid rgba(255, 255, 255, 0.4);
            border-radius: 9999px;
            font-size: 11px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s ease;
          }

          .create-account-btn:hover {
            background-color: rgba(255, 255, 255, 0.1);
            border-color: #ffffff;
          }

          /* =================================================
             RESPONSIVE BREAKPOINTS
          ================================================= */

          /* Mobile Phones */
          @media (max-width: 767px) {
            .login-page-wrapper {
              align-items: flex-start;
              padding: max(18px, env(safe-area-inset-top)) 14px max(18px, env(safe-area-inset-bottom)) 14px;
            }
            .content-container {
              flex-direction: column;
              justify-content: flex-start;
              gap: 0;
            }
            /* Completely hide hero text to fix the unwanted fullscreen text issue */
            .hero-section {
              display: none !important; 
            }
            .glass-panel {
              width: 100%;
              max-width: 430px;
              padding: 24px 18px;
              border-radius: 20px;
            }
            .form-header { margin-bottom: 20px; }
            .form-title { font-size: 23px; }
            .login-form { gap: 14px; }
          }

          /* Tablets */
          @media (min-width: 768px) and (max-width: 1023px) {
            .login-page-wrapper { padding: 32px; }
            .content-container {
              flex-direction: column;
              max-width: 650px;
              gap: 30px;
            }
            .hero-section {
              width: 100%;
              text-align: center;
              margin-bottom: 1rem;
            }
            .hero-title {
              font-size: 2.5rem;
              text-align: center;
            }
            .glass-panel {
              width: 100%;
              max-width: 450px;
            }
          }

          /* Desktop / Large Screens fall back to default styling */
        `}
      </style>

      <div className="login-page-wrapper">
        <div className="content-container">
          
          <div className="glass-panel">
            <div className="form-header">
              <h2 className="form-title">
                Experience Luxury<br />&amp; Tranquility
              </h2>
              <p className="form-subtitle">
                Sign in to access your exclusive resort dashboard and upcoming stays.
              </p>
            </div>

            <form onSubmit={handleLogin} className="login-form">
              <div className="input-group">
                <label htmlFor="email" className="input-label">Email Address</label>
                <input
                  id="email"
                  type="email"
                  placeholder="guest.email@example.com"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="password" className="input-label">Password</label>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••••"
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="form-options">
                <label className="remember-me">
                  <input type="checkbox" className="checkbox-input" />
                  <span className="checkbox-label">Remember Me</span>
                </label>
                <span className="forgot-password" onClick={() => navigate('/guest/forgot-password')}>
                  Forgot Password?
                </span>
              </div>

              <button type="submit" className="submit-btn">LOG IN</button>
              
              {error && <p className="error-message">{error}</p>}
            </form>

            <div className="create-account-container">
              <span className="create-account-text">Don't have an account?</span>
              <button type="button" className="create-account-btn" onClick={() => navigate('/guest/register')}>
                CREATE AN ACCOUNT
              </button>
            </div>
          </div>

          <div className="hero-section">
            <h1 className="hero-title">
              Find your sanctuary.<br />
              Escape the ordinary.<br />
              Your paradise is just a<br />
              log-in away.
            </h1>
          </div>

        </div>
      </div>
    </>
  );
};

export default CustomerLoginPage;
