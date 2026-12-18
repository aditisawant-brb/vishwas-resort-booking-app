import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import logo from './assets/logo.jpg';
import { api } from './api';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);

  // Detect screen size changes and manage responsive states
  useEffect(() => {
    const handleResize = () => {
      // Treat screens under 1024px (tablets & mobiles) as overlay/drawer layout
      const isSmallScreen = window.innerWidth <= 1024;
      setIsMobileOrTablet(isSmallScreen);
      if (isSmallScreen) {
        setIsCollapsed(true);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update dynamic CSS variable on document element for seamless layout flow
  useEffect(() => {
    let width = isCollapsed ? '80px' : '260px';
    if (isMobileOrTablet) {
      width = '0px'; // No margin pushed on mobile/tablet so drawer overlays cleanly
    }
    document.documentElement.style.setProperty('--sidebar-width', width);
  }, [isCollapsed, isMobileOrTablet]);

  const toggleSidebar = () => {
    setIsCollapsed(prev => !prev);
  };

  const handleLogout = () => {
    api('/api/auth/admin/logout', { method: 'POST', admin: true }).catch(() => {});
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminName');
    navigate('/admin/login');
  };

  const navItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/admin/bookings', label: 'Bookings', icon: '📅' },
    { path: '/admin/rooms', label: 'Rooms', icon: '🛏️' },
    { path: '/admin/meals', label: 'Meals & Kitchen', icon: '🍽️' },
    { path: '/admin/reviews', label: 'Reviews', icon: '⭐' },
    { path: '/admin/gallery', label: 'Gallery', icon: '🖼️' },
    { path: '/admin/settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <>
      <style>{`
        :root {
          --sidebar-width: 260px;
        }

        /* Top-Right Fixed Floating Toggle Button for Tablets & Mobile */
        .mobile-toggle-btn {
          display: none;
          position: fixed;
          top: 15px;
          right: 20px;
          z-index: 101;
          background: #161618;
          border: 1px solid #2a2a35;
          color: #c4a775;
          border-radius: 8px;
          width: 42px;
          height: 42px;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 1.2rem;
          box-shadow: 0 4px 15px rgba(0,0,0,0.6);
          transition: all 0.2s ease;
        }

        .mobile-toggle-btn:active {
          transform: scale(0.95);
        }

        /* Sidebar Container */
        .admin-sidebar {
          width: var(--sidebar-width);
          background-color: #111215; 
          border-right: 1px solid #2a2a35;
          color: white;
          display: flex;
          flex-direction: column;
          padding: 25px 15px;
          position: fixed;
          height: 100vh;
          box-sizing: border-box;
          top: 0;
          left: 0;
          font-family: 'Georgia', serif;
          z-index: 100;
          transition: width 0.3s ease, transform 0.3s ease;
        }

        .sidebar-top-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 30px;
        }

        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          overflow: hidden;
          white-space: nowrap;
        }

        .sidebar-logo {
          width: 44px;
          height: 44px;
          min-width: 44px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid #c4a775;
        }

        .brand-text h2 { margin: 0; font-size: 1.1rem; font-weight: normal; color: #ffffff; }
        .brand-text p { margin: 2px 0 0 0; font-size: 0.7rem; color: #c4a775; font-family: system-ui, sans-serif; text-transform: uppercase; letter-spacing: 1px; }

        .toggle-btn {
          background: transparent;
          border: 1px solid #2a2a35;
          color: #c4a775;
          border-radius: 6px;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .toggle-btn:hover {
          background-color: rgba(196, 167, 117, 0.1);
          border-color: #c4a775;
        }

        .sidebar-nav { 
          list-style: none; 
          padding: 0; 
          margin: 0; 
          display: flex; 
          flex-direction: column; 
          gap: 8px; 
          font-family: system-ui, sans-serif; 
        }

        .sidebar-link {
          text-decoration: none; 
          color: #888895; 
          font-size: 0.95rem; 
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px; 
          border-radius: 6px; 
          transition: all 0.2s ease;
          white-space: nowrap;
          overflow: hidden;
        }

        .sidebar-link-icon {
          font-size: 1.1rem;
          min-width: 24px;
          text-align: center;
        }

        .sidebar-link:hover { color: #ffffff; background-color: rgba(255, 255, 255, 0.05); }
        .sidebar-link.active { background-color: #c4a775; color: #111215; font-weight: 600; }

        .sidebar-footer { margin-top: auto; }

        .logout-btn {
          width: 100%; 
          padding: 12px 8px; 
          background-color: transparent; 
          color: #c4a775;
          border: 1px solid #c4a775; 
          border-radius: 6px; 
          cursor: pointer; 
          font-size: 0.85rem; 
          font-weight: bold; 
          transition: 0.3s; 
          font-family: system-ui, sans-serif;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .logout-btn:hover { background-color: #c4a775; color: #111215; }

        /* Desktop Collapsed view */
        .admin-sidebar.collapsed .brand-text,
        .admin-sidebar.collapsed .sidebar-link-text {
          display: none;
        }

        .admin-sidebar.collapsed .sidebar-top-bar {
          justify-content: center;
        }

        .admin-sidebar.collapsed .sidebar-brand {
          display: none;
        }

        .admin-sidebar.collapsed .sidebar-link {
          justify-content: center;
          padding: 12px 0;
        }

        .admin-sidebar.collapsed .logout-btn {
          padding: 12px 0;
        }

        .sidebar-backdrop {
          display: none;
        }

        /* Responsive Breakpoints for Tablets (up to 1024px) & Mobiles */
        @media (max-width: 1024px) {
          .mobile-toggle-btn {
            display: flex;
          }

          /* Dynamically pad main dashboard content so header button doesn't block text */
          .db-content {
            margin-left: 0 !important;
            padding-top: 5rem !important; 
            padding-right: 1.5rem !important;
            padding-left: 1.5rem !important;
          }

          .admin-sidebar {
            width: 260px !important;
            transform: translateX(0);
            box-shadow: 10px 0 25px rgba(0,0,0,0.5);
          }

          /* Off-screen drawer when collapsed on tablets & mobiles */
          .admin-sidebar.collapsed {
            transform: translateX(-100%);
          }

          .admin-sidebar.collapsed .brand-text,
          .admin-sidebar.collapsed .sidebar-link-text,
          .admin-sidebar.collapsed .sidebar-brand {
            display: flex !important;
          }

          .admin-sidebar.collapsed .sidebar-link {
            justify-content: flex-start !important;
            padding: 12px !important;
          }

          /* Darkened Overlay when expanded on Tablet/Mobile */
          .sidebar-backdrop.active {
            display: block;
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.7);
            backdrop-filter: blur(3px);
            z-index: 99;
          }
        }
      `}</style>

      {/* Floating Toggle Button positioned cleanly on top right */}
      <button 
        className="mobile-toggle-btn" 
        onClick={toggleSidebar} 
        aria-label="Toggle Navigation Menu"
      >
        {isCollapsed ? '☰' : '✕'}
      </button>

      {/* Dimmed backdrop when sidebar drawer opens on tablet/mobile */}
      <div 
        className={`sidebar-backdrop ${!isCollapsed && isMobileOrTablet ? 'active' : ''}`} 
        onClick={() => setIsCollapsed(true)} 
      />

      <aside className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-top-bar">
          <div className="sidebar-brand">
            <img src={logo} alt="Resort Logo" className="sidebar-logo" />
            <div className="brand-text">
              <h2>Vishwas Resort</h2>
              <p>Admin Portal</p>
            </div>
          </div>
          
          <button 
            onClick={toggleSidebar} 
            className="toggle-btn" 
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            aria-label="Toggle Sidebar"
          >
            {isCollapsed ? '❯' : '❮'}
          </button>
        </div>
        
        <nav>
          <ul className="sidebar-nav">
            {navItems.map(item => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link 
                    to={item.path} 
                    className={`sidebar-link ${isActive ? 'active' : ''}`}
                    title={isCollapsed && !isMobileOrTablet ? item.label : ''}
                    onClick={() => isMobileOrTablet && setIsCollapsed(true)}
                  >
                    <span className="sidebar-link-icon">{item.icon}</span>
                    <span className="sidebar-link-text">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button 
            onClick={handleLogout} 
            className="logout-btn"
            title={isCollapsed && !isMobileOrTablet ? "Logout" : ""}
          >
            {isCollapsed && !isMobileOrTablet ? '🚪' : 'LOGOUT'}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;