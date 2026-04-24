import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye, EyeOff, Mail, Lock, User, Phone,
  Calendar, ChevronRight, Activity, Shield,
  Zap, AlertCircle, CheckCircle, ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

export default function AuthPage() {
  const [mode, setMode]               = useState('login');
  const [showPwd, setShowPwd]         = useState(false);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const { login, updatePatient }      = useApp();
  const navigate                      = useNavigate();

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm]     = useState({
    firstName: '', lastName: '', email: '',
    phone: '', dob: '', gender: '',
  });

  /* ── Handlers ── */
  const handleLogin = async (e) => {
    e.preventDefault(); setError('');
    if (!loginForm.email || !loginForm.password) {
      setError('Please fill in all fields.'); return;
    }
    setLoading(true);
    try {
      try {
        const r = await axios.post(`${API_BASE}/auth/login`, loginForm, { timeout: 2500 });
        if (r.data?.patient) updatePatient(r.data.patient);
      } catch (_) {}
      if (login(loginForm.email, loginForm.password)) navigate('/dashboard');
      else setError('Invalid credentials. Try any email + password for demo.');
    } finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault(); setError('');
    if (!regForm.firstName || !regForm.email || !regForm.gender) {
      setError('Please fill in all required fields (*).'); return;
    }
    setLoading(true);
    try {
      try { await axios.post(`${API_BASE}/auth/register`, regForm, { timeout: 2500 }); } catch (_) {}
      updatePatient({ ...regForm });
      login(regForm.email, 'demo');
      navigate('/dashboard');
    } finally { setLoading(false); }
  };

  const features = [
    { icon: Activity, text: 'Real-time AI Analysis' },
    { icon: Shield,   text: 'HIPAA Compliant'       },
    { icon: Zap,      text: '95%+ Accuracy'         },
  ];

  return (
    <div className="auth-page">
      {/* ─── LEFT: Hero Panel ─── */}
      <div className="auth-hero">
        <div className="hero-grid" />
        <div className="hero-glow-1" />
        <div className="hero-glow-2" />

        {/* Logo */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div style={{
              width: 48, height: 48, borderRadius: 14,
              background: 'linear-gradient(135deg,#2563eb,#0ea5e9)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(37,99,235,0.4)',
            }}>
              <Eye size={24} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', fontFamily: "'Plus Jakarta Sans',sans-serif", lineHeight: 1 }}>
                RetinaScan
              </div>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.2em', color: '#22d3ee', textTransform: 'uppercase' }}>
                AI Platform
              </div>
            </div>
          </div>
        </div>

        {/* Center content */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          {/* Eye scanner animation */}
          <div style={{ marginBottom: '2.5rem' }}>
            <div className="scanner-wrap anim-float" style={{ margin: '0 auto' }}>
              <div className="scanner-ring-1" />
              <div className="scanner-ring-2" />
              <div className="scanner-ring-3" />
              <div className="scanner-core">
                <Eye size={40} color="#60a5fa" />
              </div>
              <div className="scanner-beam">
                <div className="scanner-beam-line" />
              </div>
              <div className="scanner-pulse" />
            </div>
          </div>

          <h1 style={{
            fontSize: '2.4rem', fontWeight: 800, color: '#fff',
            lineHeight: 1.15, marginBottom: '1rem',
            fontFamily: "'Plus Jakarta Sans',sans-serif",
          }}>
            Advanced Diabetic<br />
            <span className="gradient-text">Retinopathy Detection</span>
          </h1>

          <p style={{ color: '#7b9cc9', fontSize: '1rem', lineHeight: 1.7, maxWidth: 400, marginBottom: '2rem' }}>
            AI-powered retinal analysis for early detection and clinical management
            of diabetic retinopathy — protecting vision with precision diagnostics.
          </p>

          {/* Feature chips */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {features.map(({ icon: Icon, text }) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                  background: 'rgba(37,99,235,0.15)',
                  border: '1px solid rgba(56,139,253,0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={16} color="#60a5fa" />
                </div>
                <span style={{ fontSize: '0.9rem', color: '#94b8d9', fontWeight: 500 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{ position: 'relative', zIndex: 2, color: '#2c4a6b', fontSize: '0.78rem' }}>
          © 2024 RetinaScan AI · Powered by Deep Learning
        </div>
      </div>

      {/* ─── RIGHT: Form Panel ─── */}
      <div className="auth-form-panel">
        <div className="auth-form-box anim-fade-up">

          {/* Header */}
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#e8f0fe', marginBottom: '0.5rem' }}>
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p style={{ color: '#6b8aad', fontSize: '0.9rem' }}>
              {mode === 'login'
                ? 'Sign in to access your retinal scan dashboard'
                : 'Register as a patient to get started with RetinaScan AI'
              }
            </p>
          </div>

          {/* Tab switcher */}
          <div className="tab-switch" style={{ marginBottom: '1.75rem' }}>
            <button className={`tab-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); setError(''); }}>
              Sign In
            </button>
            <button className={`tab-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => { setMode('register'); setError(''); }}>
              Register
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="alert-error anim-fade-in" style={{ marginBottom: '1.25rem' }}>
              <AlertCircle size={15} />
              {error}
            </div>
          )}

          {/* ── LOGIN FORM ── */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

              <div>
                <label className="form-label">Email Address</label>
                <div className="input-icon-wrap">
                  <Mail size={15} className="icon" />
                  <input
                    type="email" required
                    className="form-input"
                    placeholder="you@example.com"
                    value={loginForm.email}
                    onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Password</label>
                  <button type="button" style={{ fontSize: '0.8rem', color: '#60a5fa', background: 'none', border: 'none', cursor: 'pointer' }}>
                    Forgot password?
                  </button>
                </div>
                <div className="input-icon-wrap" style={{ position: 'relative' }}>
                  <Lock size={15} className="icon" />
                  <input
                    type={showPwd ? 'text' : 'password'} required
                    className="form-input"
                    placeholder="Enter your password"
                    style={{ paddingRight: '2.75rem' }}
                    value={loginForm.password}
                    onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    style={{
                      position: 'absolute', right: '0.9rem', top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', color: '#4a6080',
                    }}
                  >
                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '0.25rem' }}>
                {loading
                  ? <><div className="spinner" style={{ width: 18, height: 18 }} /> Signing in...</>
                  : <> Sign In <ArrowRight size={16} /></>
                }
              </button>

              <p style={{ textAlign: 'center', fontSize: '0.82rem', color: '#3a5580' }}>
                Demo: Use any email + any password to log in
              </p>
            </form>
          )}

          {/* ── REGISTER FORM ── */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>

              <div className="form-grid-2">
                <div>
                  <label className="form-label">First Name *</label>
                  <div className="input-icon-wrap">
                    <User size={14} className="icon" />
                    <input type="text" required className="form-input" placeholder="Arjun"
                      value={regForm.firstName}
                      onChange={e => setRegForm(p => ({ ...p, firstName: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label className="form-label">Last Name *</label>
                  <input type="text" required className="form-input" placeholder="Sharma"
                    value={regForm.lastName}
                    onChange={e => setRegForm(p => ({ ...p, lastName: e.target.value }))} />
                </div>
              </div>

              <div>
                <label className="form-label">Email Address *</label>
                <div className="input-icon-wrap">
                  <Mail size={14} className="icon" />
                  <input type="email" required className="form-input" placeholder="you@example.com"
                    value={regForm.email}
                    onChange={e => setRegForm(p => ({ ...p, email: e.target.value }))} />
                </div>
              </div>

              <div>
                <label className="form-label">Phone Number</label>
                <div className="input-icon-wrap">
                  <Phone size={14} className="icon" />
                  <input type="tel" className="form-input" placeholder="+91 98765 43210"
                    value={regForm.phone}
                    onChange={e => setRegForm(p => ({ ...p, phone: e.target.value }))} />
                </div>
              </div>

              <div className="form-grid-2">
                <div>
                  <label className="form-label">Date of Birth</label>
                  <div className="input-icon-wrap">
                    <Calendar size={14} className="icon" />
                    <input type="date" className="form-input"
                      value={regForm.dob}
                      onChange={e => setRegForm(p => ({ ...p, dob: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label className="form-label">Gender *</label>
                  <select required className="form-input"
                    value={regForm.gender}
                    onChange={e => setRegForm(p => ({ ...p, gender: e.target.value }))}>
                    <option value="">Select gender</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '0.5rem' }}>
                {loading
                  ? <><div className="spinner" style={{ width: 18, height: 18 }} /> Creating account...</>
                  : <> Create Account <ArrowRight size={16} /></>
                }
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
