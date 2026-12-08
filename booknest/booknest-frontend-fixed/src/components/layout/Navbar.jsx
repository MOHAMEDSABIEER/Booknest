import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';

// Purpose: Main navigation bar.
// Links: Home, Catalogue, Circulation, Holds, Fines Ledger.
export default function Navbar() {
  const { fullName, role, email } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const linkClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <span className="brand">BookNest</span>
        <div className="nav-links">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/catalogue" className={linkClass}>
            Catalogue
          </NavLink>
          <NavLink to="/circulation" className={linkClass}>
            Circulation
          </NavLink>
          <NavLink to="/holds" className={linkClass}>
            Holds
          </NavLink>
          <NavLink to="/fines" className={linkClass}>
            Fines Ledger
          </NavLink>
        </div>
      </div>
      <div className="navbar-right">
        <span>
          {fullName || email} · {role}
        </span>
        <button className="btn-logout" onClick={handleLogout} data-testid="logout-button">
          Logout
        </button>
      </div>
    </nav>
  );
}
