import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, Users, UserRound, Briefcase, Calculator, LogOut, ChevronRight } from 'lucide-react';
import { BrandMark } from './Icons';
import { useAuth } from '../context/AuthContext';

// Dashboard is available to every signed-in user; Users is Admin-only.
const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/users', label: 'Users', icon: UserRound, adminOnly: true },
  { to: '/sales-persons', label: 'Sales Person', icon: Briefcase },
  { to: '/multi-tile-layout', label: 'Multi-Tile Layout Studio', icon: Calculator },
  { to: '/universal-room-calculator', label: 'Universal Room Calculator', icon: Calculator },
  { to: '/tile-calculation', label: 'Tile Calculation', icon: Calculator },
];

export default function Sidebar({ open, onNavigate }) {
  const { user, logout, isAdmin } = useAuth();
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Main navigation">
      <Link to="/" className="sidebar-brand" onClick={onNavigate} aria-label="Dashboard">
        <BrandMark />
        <div className="brand-name"><b>TILES</b><span>CALCULATOR</span></div>
      </Link>

      <nav className="sidebar-nav">
        {NAV.filter((n) => !n.adminOnly || isAdmin).map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={22} strokeWidth={1.5} /> {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-spacer" />
      <div className="sidebar-tag">Better spaces<br />start with right<br />measurements</div>
      <div className="sidebar-user">
        <span className="avatar avatar-lg">{String(user?.userName || '?').charAt(0).toUpperCase()}</span>
        <div className="user-text">
          <div className="who" title={user?.email}>{user?.userName}</div>
          <div className="role">{user?.role}</div>
        </div>
        <ChevronRight size={16} className="user-chev" aria-hidden="true" />
      </div>
      <button type="button" className="logout-btn" onClick={logout}>
        <LogOut size={22} strokeWidth={1.5} /> Logout
      </button>
    </aside>
  );
}
