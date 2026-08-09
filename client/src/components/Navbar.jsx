import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import NotificationBell from './NotificationBell';
import { Activity, LogOut, User as UserIcon } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'doctor':
        return '/doctor/dashboard';
      case 'receptionist':
      case 'admin':
        return '/receptionist/dashboard';
      default:
        return '/patient/dashboard';
    }
  };

  return (
    <header
      style={{
        height: '64px',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.5rem',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
        <div
          style={{
            backgroundColor: '#0284c7',
            color: '#ffffff',
            padding: '8px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Activity size={22} />
        </div>
        <span style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.02em' }}>
          Queue<span style={{ color: '#0284c7' }}>Less</span>
        </span>
      </Link>

      <nav style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <Link to="/" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#475569' }}>
          Home
        </Link>

        {(!user || user.role === 'patient') && (
          <Link to="/book-token" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#475569' }}>
            Book Token
          </Link>
        )}

        <Link to="/queue-display" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#475569' }}>
          Live Display
        </Link>

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <NotificationBell />

            <Link
              to={getDashboardPath()}
              className="btn btn-secondary"
              style={{ fontSize: '0.875rem', padding: '0.45rem 0.9rem' }}
            >
              <UserIcon size={16} />
              <span>Dashboard</span>
            </Link>

            <div
              style={{
                backgroundColor: '#f1f5f9',
                padding: '0.35rem 0.75rem',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontWeight: '600',
                color: '#334155',
                textTransform: 'capitalize',
              }}
            >
              {user.role}
            </div>

            <button
              onClick={handleLogout}
              className="btn btn-secondary"
              style={{ padding: '0.45rem 0.75rem', color: '#ef4444' }}
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '0.45rem 1rem' }}>
              Login
            </Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '0.45rem 1rem' }}>
              Register
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
