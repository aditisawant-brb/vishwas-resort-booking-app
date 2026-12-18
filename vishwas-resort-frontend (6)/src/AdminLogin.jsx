import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api';

// Import your background image here
import bgImage from './assets/night_time.jpg'; 

const AdminLogin = () => {
  // --- Form State ---
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // --- Typing Effect State ---
  const [typedText, setTypedText] = useState('');
  const navigate = useNavigate();

  const fullMessage = "HELLO, ADMIN!\n\nA new day, new check-ins, and new memories to create. Let's make every stay unforgettable!";
  
  // --- Typing Animation Logic ---
  useEffect(() => {
    let currentIndex = 0;
    const typingInterval = setInterval(() => {
      if (currentIndex <= fullMessage.length) {
        setTypedText(fullMessage.slice(0, currentIndex));
        currentIndex++;
      } else {
        clearInterval(typingInterval);
      }
    }, 45); 

    return () => clearInterval(typingInterval);
  }, []);

  // --- API Authentication Logic ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const data = await api('/api/auth/admin/login', {
        method: 'POST', body: JSON.stringify({ email, password }),
      });

        // Double-checking role for extra security on the frontend
        if (data.role === 'ADMIN') {
          localStorage.setItem('adminToken', data.token);
          localStorage.setItem('adminName', data.fullName);
          
          // Redirect to your sketched dashboard
          navigate('/admin/dashboard');
        } else {
          setError('Access Denied: You do not have administrator privileges.');
        }
    } catch (err) {
      console.error('Admin Login Error:', err);
      setError(err.message || 'Unable to log in.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Lato:wght@300;400;700&display=swap');

          .admin-login-wrapper {
            min-height: 100vh;
            width: 100%;
            background-image: linear-gradient(rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.65)), url('${bgImage}');
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            background-attachment: fixed;
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: 'Lato', sans-serif;
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }

          .admin-login-container {
            display: flex;
            width: 95%;
            max-width: 1500px; 
            justify-content: space-between;
            align-items: center;
            gap: 60px;
            padding: 0 20px;
          }

          .hero-text-section {
            flex: 1;
            max-width: 700px;
          }

          .hero-text-section h1 {
            color: #E8D3A2; 
            font-size: 3.2rem;
            line-height: 1.4;
            font-family: 'Playfair Display', serif;
            font-weight: 500;
            text-shadow: 2px 4px 12px rgba(0, 0, 0, 0.8);
            margin: 0;
            white-space: pre-wrap; 
          }

          .login-card-section {
            width: 100%;
            max-width: 480px;
            margin-left: auto; 
          }

          .glass-card {
            background: rgba(20, 30, 40, 0.45); 
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            border: 1px solid rgba(232, 211, 162, 0.2);
            border-top: 1px solid rgba(255, 255, 255, 0.3);
            border-left: 1px solid rgba(255, 255, 255, 0.3);
            border-radius: 20px;
            padding: 60px 45px; 
            min-height: 550px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4), inset 0 0 20px rgba(255, 255, 255, 0.05);
            color: #fff;
          }

          .glass-card h2 {
            text-align: center;
            font-size: 2.2rem;
            margin-bottom: 8px;
            font-family: 'Playfair Display', serif;
            font-weight: 600;
            color: #ffffff;
            letter-spacing: 0.5px;
          }

          .subtitle {
            text-align: center;
            font-size: 0.95rem;
            margin-bottom: 45px; 
            color: #b0c4de;
            font-weight: 300;
            letter-spacing: 0.3px;
          }

          .error-banner {
            background: rgba(255, 87, 87, 0.15);
            border-left: 4px solid #ff5757;
            color: #ffb3b3;
            padding: 12px 15px;
            border-radius: 4px;
            font-size: 0.9rem;
            margin-bottom: 25px;
          }

          .input-group {
            margin-bottom: 28px; 
            display: flex;
            flex-direction: column;
          }

          .input-group label {
            font-size: 0.85rem;
            margin-bottom: 10px;
            color: #cfd8dc;
            font-weight: 500;
            letter-spacing: 0.5px;
            text-transform: uppercase;
          }

          .input-group input {
            background: rgba(255, 255, 255, 0.06);
            border: 1px solid rgba(255, 255, 255, 0.15);
            padding: 16px; 
            border-radius: 10px;
            color: #fff;
            font-size: 1rem;
            font-family: 'Lato', sans-serif;
            outline: none;
            transition: all 0.3s ease;
          }

          .input-group input::placeholder {
            color: rgba(255, 255, 255, 0.3);
          }

          .input-group input:focus {
            background: rgba(255, 255, 255, 0.1);
            border-color: #E8D3A2;
            box-shadow: 0 0 10px rgba(232, 211, 162, 0.2);
          }

          .form-actions {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 40px; 
            font-size: 0.9rem;
            color: #b0c4de;
          }

          .remember-me {
            display: flex;
            align-items: center;
            gap: 8px;
            cursor: pointer;
          }

          .remember-me input[type="checkbox"] {
            accent-color: #2b422a;
            width: 16px;
            height: 16px;
            cursor: pointer;
          }

          .forgot-password {
            color: #E8D3A2;
            text-decoration: none;
            transition: opacity 0.2s ease;
          }

          .forgot-password:hover {
            opacity: 0.8;
            text-decoration: underline;
          }

          .login-btn {
            width: 100%;
            background-color: #2b422a; 
            color: #ffffff;
            padding: 18px; 
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 10px;
            font-size: 1.05rem;
            font-weight: 700;
            font-family: 'Lato', sans-serif;
            letter-spacing: 1.5px;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            margin-top: auto;
          }

          .login-btn:hover:not(:disabled) {
            background-color: #1e301d;
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
          }

          .login-btn:active:not(:disabled) {
            transform: translateY(0);
          }

          .login-btn:disabled {
            background-color: #4a5c49;
            color: #a0aab2;
            cursor: not-allowed;
            box-shadow: none;
          }

          @media (max-width: 1100px) {
            .admin-login-container {
              flex-direction: column;
              justify-content: center;
              text-align: center;
              padding: 40px 20px;
              gap: 40px;
            }
            
            .hero-text-section h1 {
              font-size: 2.5rem;
            }

            .login-card-section {
              margin-left: 0; 
            }
            
            .glass-card {
              min-height: auto;
              padding: 40px 30px;
            }
          }
        `}
      </style>

      <div className="admin-login-wrapper">
        <div className="admin-login-container">
          
          <div className="hero-text-section">
            <h1>{typedText}</h1>
          </div>

          <div className="login-card-section">
            <div className="glass-card">
              <h2>Vishwas Resort</h2>
              <p className="subtitle">Admin Control Center</p>

              {error && <div className="error-banner">{error}</div>}

              <form onSubmit={handleLogin}>
                <div className="input-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    placeholder="admin@vishwasresort.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="form-actions">
                  <label className="remember-me">
                    <input type="checkbox" id="remember" />
                    Remember Me
                  </label>
                  <a href="#forgot" className="forgot-password">Forgot Password?</a>
                </div>

                <button type="submit" className="login-btn" disabled={isLoading}>
                  {isLoading ? 'AUTHENTICATING...' : 'SECURE LOGIN'}
                </button>
              </form>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default AdminLogin;
