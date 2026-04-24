import { useState } from 'react';
import { User, Mail, Phone, Calendar, Activity, Edit3, Save, X, CheckCircle, Shield, Key } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useApp } from '../context/AppContext';
import { formatDate } from '../data/mockData';

export default function ProfilePage() {
  const { patient, updatePatient } = useApp();
  const [editing, setEditing]     = useState(false);
  const [saved, setSaved]         = useState(false);
  const [form, setForm]           = useState({ ...patient });

  const handleSave = () => {
    updatePatient(form);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3500);
    try { fetch('http://localhost:8000/patient/update', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }); } catch (_) {}
  };

  const fields = [
    { key: 'firstName', label: 'First Name',    icon: User,     type: 'text'  },
    { key: 'lastName',  label: 'Last Name',     icon: User,     type: 'text'  },
    { key: 'email',     label: 'Email Address', icon: Mail,     type: 'email' },
    { key: 'phone',     label: 'Phone Number',  icon: Phone,    type: 'tel'   },
    { key: 'dob',       label: 'Date of Birth', icon: Calendar, type: 'date'  },
    { key: 'gender',    label: 'Gender',        icon: Activity, type: 'select'},
  ];

  return (
    <DashboardLayout title="Profile" subtitle="Manage your patient details">
      <div style={{ maxWidth: 760, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

        {/* ── Profile hero card ── */}
        <div className="card anim-fade-up" style={{ border: '1px solid rgba(56,139,253,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
            {/* Avatar */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div style={{
                width: 88, height: 88, borderRadius: 22,
                background: 'linear-gradient(135deg,#2563eb,#0ea5e9)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem', fontWeight: 800, color: '#fff',
                boxShadow: '0 8px 24px rgba(37,99,235,0.4)',
              }}>
                {patient.firstName[0]}{patient.lastName[0]}
              </div>
              <div style={{ position: 'absolute', bottom: 4, right: 4, width: 14, height: 14, borderRadius: '50%', background: '#4ade80', border: '2px solid var(--bg-surface)' }} />
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#e8f0fe', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                {patient.firstName} {patient.lastName}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#5a7a9a', marginTop: '0.25rem' }}>{patient.email}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem', marginTop: '0.75rem' }}>
                {[
                  { label: patient.id,         color: '#3b82f6' },
                  { label: `Age ${patient.age}`,color: '#22d3ee' },
                  { label: patient.gender,      color: '#a78bfa' },
                ].map(({ label, color }) => (
                  <span key={label} style={{ fontSize: '0.78rem', fontWeight: 600, padding: '0.2rem 0.75rem', borderRadius: 999, color, background: color + '15', border: `1px solid ${color}30` }}>
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {/* Edit button */}
            <div style={{ display: 'flex', gap: '0.625rem', flexShrink: 0 }}>
              {!editing ? (
                <button onClick={() => setEditing(true)} className="btn btn-outline" style={{ gap: '0.5rem' }}>
                  <Edit3 size={14} /> Edit Profile
                </button>
              ) : (
                <>
                  <button onClick={() => { setForm({ ...patient }); setEditing(false); }} className="btn btn-ghost btn-sm">
                    <X size={14} /> Cancel
                  </button>
                  <button onClick={handleSave} className="btn btn-primary btn-sm">
                    <Save size={14} /> Save Changes
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ── Success toast ── */}
        {saved && (
          <div className="alert-success anim-fade-in">
            <CheckCircle size={16} /> Profile updated successfully!
          </div>
        )}

        {/* ── Personal info ── */}
        <div className="card anim-fade-up d-100">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#e8f0fe', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={16} color="#3b82f6" /> Personal Information
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            {fields.map(({ key, label, icon: Icon, type }) => (
              <div key={key}>
                <label className="form-label">{label}</label>
                {editing ? (
                  type === 'select' ? (
                    <select className="form-input" value={form[key] || ''} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  ) : (
                    <div className="input-icon-wrap">
                      <Icon size={14} className="icon" />
                      <input type={type} className="form-input" value={form[key] || ''}
                        onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} />
                    </div>
                  )
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: 10, background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                    <Icon size={14} color="#3b82f6" />
                    <span style={{ fontSize: '0.9rem', color: '#c8d8f0', fontWeight: 500 }}>
                      {key === 'dob' && patient[key] ? formatDate(patient[key]) : patient[key] || '—'}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── Account info ── */}
        <div className="card anim-fade-up d-200">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#e8f0fe', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={16} color="#3b82f6" /> Account Information
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            {[
              { label: 'Patient ID',         value: patient.id },
              { label: 'Registration Date',  value: formatDate(patient.registeredAt || '2024-01-10') },
              { label: 'Account Status',     value: 'Active', isStatus: true },
              { label: 'Data Storage',       value: 'Encrypted · HIPAA Compliant' },
            ].map(({ label, value, isStatus }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.875rem 0', borderBottom: '1px solid rgba(56,139,253,0.07)' }}
                className="last-no-border">
                <span style={{ fontSize: '0.875rem', color: '#5a7a9a' }}>{label}</span>
                {isStatus
                  ? <span className="badge badge-green" style={{ fontSize: '0.75rem' }}>{value}</span>
                  : <span style={{ fontSize: '0.875rem', fontWeight: 500, color: '#c8d8f0' }}>{value}</span>
                }
              </div>
            ))}
          </div>
        </div>

        {/* ── Security ── */}
        <div className="card anim-fade-up d-300">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#e8f0fe', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Key size={16} color="#3b82f6" /> Security
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '0.9rem', color: '#c8d8f0', fontWeight: 500, marginBottom: '0.2rem' }}>Password</div>
              <div style={{ fontSize: '0.8rem', color: '#3a5580' }}>Last changed 3 months ago</div>
            </div>
            <button className="btn btn-ghost btn-sm">Change Password</button>
          </div>
        </div>

        {/* ── Danger zone ── */}
        <div className="card anim-fade-up d-400" style={{ border: '1px solid rgba(239,68,68,0.15)', background: 'rgba(69,10,10,0.08)' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ef4444', marginBottom: '0.75rem' }}>Danger Zone</h3>
          <p style={{ fontSize: '0.82rem', color: '#6b3a3a', marginBottom: '1rem', lineHeight: 1.6 }}>
            Permanently delete your account and all associated retinal scan data. This action cannot be undone.
          </p>
          <button className="btn btn-sm" style={{ color: '#ef4444', background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 10 }}>
            Delete My Account
          </button>
        </div>

      </div>
    </DashboardLayout>
  );
}
