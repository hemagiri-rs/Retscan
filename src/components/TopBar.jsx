import { Bell, Search, HelpCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function TopBar({ title, subtitle }) {
  const { patient } = useApp();

  return (
    <header className="topbar">
      {/* Page title */}
      <div style={{ flex: 1 }}>
        <h1 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#e8f0fe', lineHeight: 1 }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: '0.78rem', color: '#3a5580', marginTop: '0.25rem' }}>{subtitle}</p>
        )}
      </div>

      {/* Right controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* Search pill */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.6rem',
          padding: '0.5rem 1rem', borderRadius: 10,
          background: 'rgba(20,39,66,0.8)', border: '1px solid rgba(56,139,253,0.12)',
          cursor: 'pointer', minWidth: 180,
        }}>
          <Search size={13} color="#4a6080" />
          <span style={{ fontSize: '0.82rem', color: '#4a6080' }}>Search reports...</span>
          <kbd style={{ marginLeft: 'auto', fontSize: '0.65rem', color: '#2c4a6b', background: 'rgba(56,139,253,0.08)', border: '1px solid rgba(56,139,253,0.15)', borderRadius: 4, padding: '1px 5px' }}>⌘K</kbd>
        </div>

        {/* Help */}
        <button style={{
          width: 38, height: 38, borderRadius: 10, flexShrink: 0,
          background: 'rgba(20,39,66,0.8)', border: '1px solid rgba(56,139,253,0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: '#4a6080',
        }}>
          <HelpCircle size={16} />
        </button>

        {/* Notification */}
        <button style={{
          position: 'relative', width: 38, height: 38, borderRadius: 10, flexShrink: 0,
          background: 'rgba(20,39,66,0.8)', border: '1px solid rgba(56,139,253,0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: '#4a6080',
        }}>
          <Bell size={16} />
          <span style={{
            position: 'absolute', top: 8, right: 8, width: 7, height: 7,
            borderRadius: '50%', background: '#2f7cf6', border: '1.5px solid #050d1a',
          }} />
        </button>

        {/* Divider */}
        <div style={{ width: 1, height: 28, background: 'rgba(56,139,253,0.12)' }} />

        {/* Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', cursor: 'pointer' }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10, flexShrink: 0,
            background: 'linear-gradient(135deg,#2563eb,#0ea5e9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.85rem', fontWeight: 700, color: '#fff',
          }}>
            {patient.firstName[0]}{patient.lastName[0]}
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#c8d8f0', lineHeight: 1 }}>
              {patient.firstName} {patient.lastName}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#3a5580', marginTop: 2 }}>Patient</div>
          </div>
        </div>
      </div>
    </header>
  );
}
