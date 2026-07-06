import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, List, Bell, BarChart2, PlusCircle } from 'lucide-react';

const links = [
  { path: '/',          label: 'Dashboard',   icon: LayoutDashboard },
  { path: '/entries',   label: 'All entries', icon: List },
  { path: '/followups', label: 'Follow-ups',  icon: Bell },
  { path: '/analytics', label: 'Analytics',   icon: BarChart2 },
];

export default function Sidebar({ onNewEntry }) {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">HR Outreach</div>
        <div className="logo-sub">Placement team tracker</div>
      </div>

      <nav className="sidebar-nav">
        <button className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem', justifyContent: 'center' }} onClick={onNewEntry}>
          <PlusCircle size={16} /> Log contact
        </button>

        <div className="nav-section-label">Menu</div>
        {links.map(({ path, label, icon: Icon }) => (
          <button
            key={path}
            className={`nav-item ${location.pathname === path ? 'active' : ''}`}
            onClick={() => navigate(path)}
          >
            <Icon size={17} /> {label}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">v1.0 · {new Date().getFullYear()}</div>
    </aside>
  );
}
