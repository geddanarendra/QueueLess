import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LayoutDashboard, Calendar, History, Users, Monitor, Settings } from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  if (!user) return null;

  const role = user.role;

  const activeStyle = {
    backgroundColor: '#e0f2fe',
    color: '#0284c7',
    fontWeight: '600',
  };

  const navItemStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    color: '#475569',
    textDecoration: 'none',
    fontSize: '0.925rem',
    transition: 'all 0.15s ease',
    marginBottom: '0.25rem',
  };

  return (
    <aside
      style={{
        width: '240px',
        backgroundColor: '#ffffff',
        borderRight: '1px solid #e2e8f0',
        padding: '1.5rem 1rem',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ marginBottom: '1.5rem', paddingLeft: '0.5rem' }}>
        <p style={{ fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>
          Menu ({role})
        </p>
      </div>

      <nav style={{ flex: 1 }}>
        {role === 'patient' && (
          <>
            <NavLink
              to="/patient/dashboard"
              style={({ isActive }) => (isActive ? { ...navItemStyle, ...activeStyle } : navItemStyle)}
            >
              <LayoutDashboard size={18} />
              <span>My Queue</span>
            </NavLink>

            <NavLink
              to="/book-token"
              style={({ isActive }) => (isActive ? { ...navItemStyle, ...activeStyle } : navItemStyle)}
            >
              <Calendar size={18} />
              <span>Book Token</span>
            </NavLink>

            <NavLink
              to="/patient/history"
              style={({ isActive }) => (isActive ? { ...navItemStyle, ...activeStyle } : navItemStyle)}
            >
              <History size={18} />
              <span>History</span>
            </NavLink>
          </>
        )}

        {(role === 'receptionist' || role === 'admin') && (
          <>
            <NavLink
              to="/receptionist/dashboard"
              style={({ isActive }) => (isActive ? { ...navItemStyle, ...activeStyle } : navItemStyle)}
            >
              <LayoutDashboard size={18} />
              <span>Queue Overview</span>
            </NavLink>

            <NavLink
              to="/book-token"
              style={({ isActive }) => (isActive ? { ...navItemStyle, ...activeStyle } : navItemStyle)}
            >
              <Users size={18} />
              <span>Walk-in Token</span>
            </NavLink>

            <NavLink
              to="/queue-display"
              style={({ isActive }) => (isActive ? { ...navItemStyle, ...activeStyle } : navItemStyle)}
            >
              <Monitor size={18} />
              <span>Live TV Display</span>
            </NavLink>
          </>
        )}

        {role === 'doctor' && (
          <>
            <NavLink
              to="/doctor/dashboard"
              style={({ isActive }) => (isActive ? { ...navItemStyle, ...activeStyle } : navItemStyle)}
            >
              <LayoutDashboard size={18} />
              <span>My Patients Queue</span>
            </NavLink>

            <NavLink
              to="/queue-display"
              style={({ isActive }) => (isActive ? { ...navItemStyle, ...activeStyle } : navItemStyle)}
            >
              <Monitor size={18} />
              <span>Waiting Display</span>
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
