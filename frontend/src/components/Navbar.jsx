import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, PlusCircle, LayoutDashboard, ClipboardList, LogOut, Menu, X, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={user ? '/dashboard' : '/login'} className="brand" onClick={closeMenu}>
          <span className="brand-icon">
            <Compass size={20} />
          </span>
          <span>Smart Lost &amp; Found</span>
        </Link>

        {user && (
          <>
            <button
              className="menu-toggle"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
              <NavLink to="/dashboard" className="nav-link" onClick={closeMenu}>
                <LayoutDashboard size={17} />
                <span>Dashboard</span>
              </NavLink>
              <NavLink to="/browse" className="nav-link" onClick={closeMenu}>
                <Search size={17} />
                <span>Browse Items</span>
              </NavLink>
              <NavLink to="/report" className="nav-link" onClick={closeMenu}>
                <PlusCircle size={17} />
                <span>Report Item</span>
              </NavLink>
              <NavLink to="/my-reports" className="nav-link" onClick={closeMenu}>
                <ClipboardList size={17} />
                <span>My Reports &amp; Claims</span>
              </NavLink>

              <div className="nav-user">
                <span className="user-pill">{user.name}</span>
                <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            </nav>
          </>
        )}
      </div>
    </header>
  );
};

export default Navbar;
