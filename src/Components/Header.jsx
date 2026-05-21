import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';
import logo from '../assets/logo.png';

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  const toggleMenu = () => setMenuOpen(!menuOpen);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    navigate('/'); // redirect to login
  };

  return (
    <header>
      <div className="nav">
        <Link to="/dashboard" className="brand-link">
          <img src={logo} alt="Logo" className="logo-img" />
          <span className="brand-title">Nearprop</span>
        </Link>

        <nav className="desktop-nav">
          <ul className="nav-links">
            <li><Link to="/dashboard">Dashboard</Link></li>
            <li><Link to="/property">Properties</Link></li>
            <li><Link to="/SubscriptionManagement">Subscription</Link></li>
            <li><Link to="/feedpage">Reel</Link></li>
            <li><Link to="/chatpanel">ChatPanel</Link></li>
            <li><Link to="/VisitSchedule">My Visits</Link></li>
            <li><Link to="/developerprofile">Profile</Link></li>
            <li>
              {isLoggedIn ? (
                <button className="logout-btn" onClick={handleLogout}>Logout</button>
              ) : (
                <Link to="/">Login</Link>
              )}
            </li>
          </ul>
        </nav>

        <div className="menu-toggle" onClick={toggleMenu}>
          <span></span><span></span><span></span>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`mobile-menu ${menuOpen ? 'active' : ''}`}>
        <div className="mobile-menu-header">
          <img src={logo} alt="Logo" className="mobile-logo" />
          <span className="mobile-brand-title">Nearprop</span>
          <button className="mobile-menu-close" onClick={toggleMenu}>&times;</button>
        </div>
        <ul>
          <li><Link to="/dashboard" onClick={toggleMenu}>Dashboard</Link></li>
          <li><Link to="/property" onClick={toggleMenu}>Properties</Link></li>
          <li><Link to="/SubscriptionManagement" onClick={toggleMenu}>Subscription</Link></li>
          <li><Link to="/feedpage" onClick={toggleMenu}>Reel</Link></li>
          <li><Link to="/chatpanel" onClick={toggleMenu}>ChatPanel</Link></li>
          <li><Link to="/VisitSchedule" onClick={toggleMenu}>My Visits</Link></li>
          <li><Link to="/developerprofile" onClick={toggleMenu}>Profile</Link></li>
          <li>
            {isLoggedIn ? (
              <button className="logout-btn" onClick={() => { handleLogout(); toggleMenu(); }}>
                Logout
              </button>
            ) : (
              <Link to="/" onClick={toggleMenu}>Login</Link>
            )}
          </li>
        </ul>
      </div>
    </header>
  );
}

export default Header;
