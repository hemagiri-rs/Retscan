import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Upload, FileText, User, LogOut, Eye, Activity } from 'lucide-react';
import { useApp } from '../context/AppContext';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard'   },
  { to: '/upload',    icon: Upload,           label: 'Upload Scan' },
  { to: '/reports',   icon: FileText,         label: 'My Reports'  },
  { to: '/profile',   icon: User,             label: 'Profile'     },
];

export default function Sidebar() {
  const { logout, patient } = useApp();
  const navigate = useNavigate();

  return (
    <aside className="sidebar">
      {/* ── Logo ── */}
      <div style={{
        padding: '1.5rem 1.5rem 1.25rem',
        borderBottom: '1px solid rgba(56,139,253,0.1)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.875rem',
      }}>
        <div style={{
          width: 42, height: 42, borderRadius: 12, flexShrink: 0,
          background: 'linear-gradient(135deg,#2563eb,#0ea5e9)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 14px rgba(37,99,235,0.35)',
        }}>
          <Eye size={20} color="#fff" />
        </div>
        <div>
          <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#e8f0fe', fontFamily: "'Plus Jakarta Sans',sans-serif", lineHeight: 1 }}>
            RetinaScan
          </div>
          <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.18em', color: '#22d3ee', textTransform: 'uppercase', marginTop: 2 }}>
            AI Platform
          </div>
        </div>
      </div>

      {/* ── Patient card ── */}
      <div style={{ padding: '1rem 1.25rem' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          padding: '0.875rem 1rem', borderRadius: 12,
          background: 'rgba(20,39,66,0.8)',
          border: '1px solid rgba(56,139,253,0.12)',
        }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10, flexShrink: 0,
            background: 'linear-gradient(135deg,#2563eb,#0ea5e9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.85rem', fontWeight: 700, color: '#fff',
          }}>
            {patient.firstName[0]}{patient.lastName[0]}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#e8f0fe', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {patient.firstName} {patient.lastName}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#4a6080', marginTop: 2 }}>{patient.id}</div>
          </div>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#4ade80', flexShrink: 0 }} />
        </div>
      </div>

      {/* ── Nav section label ── */}
      <div style={{ padding: '0.25rem 1.5rem 0.5rem' }}>
        <span style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.1em', color: '#2c4a6b', textTransform: 'uppercase' }}>
          Navigation
        </span>
      </div>

      {/* ── Nav links ── */}
      <nav style={{ padding: '0 1rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <Icon size={17} className="nav-icon" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* ── System status ── */}
      <div style={{ padding: '0.75rem 1.25rem', margin: '0 1rem 0.5rem', borderRadius: 12, background: 'rgba(14,102,140,0.08)', border: '1px solid rgba(34,211,238,0.12)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Activity size={13} color="#22d3ee" />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#22d3ee' }}>AI Model Status</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#4ade80', animation: 'pulse 2s ease infinite' }} />
          <span style={{ fontSize: '0.72rem', color: '#5a8a6a' }}>Online · DR v2.1</span>
        </div>
      </div>

      {/* ── Logout ── */}
      <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid rgba(56,139,253,0.08)' }}>
        <button
          onClick={() => { logout(); navigate('/'); }}
          className="nav-link"
          style={{ width: '100%', color: '#ef4444', background: 'none', border: 'none' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = 'none'}
        >
          <LogOut size={17} className="nav-icon" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
