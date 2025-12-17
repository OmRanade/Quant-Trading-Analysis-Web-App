import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Menu,
  X,
  TrendingUp,
  LogOut,
  BarChart3,
  Bell,
  Download,
  MessageSquare
} from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsOpen(false);
  };

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  const isActive = (path) => location.pathname === path;

  if (!isAuthenticated) return null;

  return (
    <nav className="navbar glass-nav">
      <div className="container">
        <Link to="/dashboard" className="navbar-brand" onClick={closeMenu}>
          <div className="brand-icon">
            <TrendingUp size={22} />
          </div>
          <span>QuantTrade</span>
        </Link>

        <button className="navbar-toggle" onClick={toggleMenu}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <div className={`navbar-menu ${isOpen ? 'active' : ''}`}>
          <Link to="/dashboard" className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`} onClick={closeMenu}>
            <BarChart3 size={18} /> Dashboard
          </Link>

          <Link to="/analytics" className={`navbar-link ${isActive('/analytics') ? 'active' : ''}`} onClick={closeMenu}>
            <BarChart3 size={18} /> Analytics
          </Link>

          <Link to="/alerts" className={`navbar-link ${isActive('/alerts') ? 'active' : ''}`} onClick={closeMenu}>
            <Bell size={18} /> Alerts
          </Link>

          <Link to="/export" className={`navbar-link ${isActive('/export') ? 'active' : ''}`} onClick={closeMenu}>
            <Download size={18} /> Export
          </Link>

          <Link to="/insights" className={`navbar-link ${isActive('/insights') ? 'active' : ''}`} onClick={closeMenu}>
            <MessageSquare size={18} /> Chatbot
          </Link>

          <button className="navbar-link logout-btn" onClick={handleLogout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
