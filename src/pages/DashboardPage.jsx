import { useNavigate } from 'react-router-dom';
import {
  ScanLine, Calendar, Eye, AlertTriangle,
  ChevronRight, Clock, TrendingUp, FileText, Plus
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useApp } from '../context/AppContext';
import { formatDate } from '../data/mockData';

/* ── Helpers ── */
const riskBadge = (level) => {
  const map = {
    Low:      'badge badge-green',
    Mild:     'badge badge-yellow',
    Moderate: 'badge badge-orange',
    Severe:   'badge badge-red',
  };
  return map[level] || 'badge badge-blue';
};

/* ── Stat Card ── */
function StatCard({ icon: Icon, label, value, sub, iconBg, iconColor, delay = 0 }) {
  return (
    <div className="stat-card anim-fade-up" style={{ animationDelay: `${delay}ms` }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{
          width: 46, height: 46, borderRadius: 12, flexShrink: 0,
          background: iconBg, border: `1px solid ${iconColor}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={20} color={iconColor} />
        </div>
        <TrendingUp size={14} color="#4ade80" />
      </div>
      <div>
        <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#e8f0fe', lineHeight: 1, marginBottom: '0.3rem' }}>
          {value}
        </div>
        <div style={{ fontSize: '0.85rem', fontWeight: 500, color: '#7b9cc9' }}>{label}</div>
        {sub && <div style={{ fontSize: '0.75rem', color: '#2c4a6b', marginTop: '0.25rem' }}>{sub}</div>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { patient, reports } = useApp();
  const navigate = useNavigate();

  const last      = reports[0];
  const totalScans = reports.length;
  const lastDate  = last ? formatDate(last.date) : '—';
  const stage     = last?.drStage   || 'Not scanned';
  const risk      = last?.riskLevel || 'Unknown';

  return (
    <DashboardLayout title="Dashboard" subtitle={`Welcome back, ${patient.firstName}`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

        {/* ── Welcome banner ── */}
        <div className="anim-fade-up" style={{
          position: 'relative', borderRadius: 20, padding: '2rem 2.5rem',
          background: 'linear-gradient(135deg, #0d2247 0%, #102b55 50%, #153060 100%)',
          border: '1px solid rgba(56,139,253,0.2)',
          overflow: 'hidden',
        }}>
          {/* bg decoration */}
          <div style={{ position: 'absolute', top: -80, right: -80, width: 260, height: 260, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,0.15), transparent)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: -60, left: '40%', width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,165,233,0.08), transparent)', pointerEvents: 'none' }} />

          <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              {/* Avatar */}
              <div style={{
                width: 64, height: 64, borderRadius: 18, flexShrink: 0,
                background: 'linear-gradient(135deg,#2563eb,#0ea5e9)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.4rem', fontWeight: 800, color: '#fff',
                boxShadow: '0 8px 24px rgba(37,99,235,0.4)',
              }}>
                {patient.firstName[0]}{patient.lastName[0]}
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 600, marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Patient Dashboard
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                  {patient.firstName} {patient.lastName}
                </div>
                <div style={{ display: 'flex', gap: '1.25rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                  {[
                    { label: `Age ${patient.age}` },
                    { label: patient.gender },
                    { label: patient.id },
                  ].map(({ label }) => (
                    <span key={label} style={{ fontSize: '0.8rem', color: '#7b9cc9' }}>{label}</span>
                  ))}
                </div>
              </div>
            </div>
            <button onClick={() => navigate('/upload')} className="btn btn-primary" style={{ gap: '0.5rem', padding: '0.75rem 1.5rem', fontSize: '0.9rem' }}>
              <Plus size={16} /> New Scan
            </button>
          </div>
        </div>

        {/* ── Stats grid ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }}>
          <StatCard icon={ScanLine}     label="Total Scans"    value={totalScans} sub="Retinal analyses"  iconBg="rgba(37,99,235,0.12)"  iconColor="#3b82f6" delay={50}  />
          <StatCard icon={Clock}        label="Last Scan"      value={lastDate}   sub="Most recent"       iconBg="rgba(34,211,238,0.1)"  iconColor="#22d3ee" delay={150} />
          <StatCard icon={Eye}          label="Current Stage"  value={stage}      sub="Latest result"     iconBg="rgba(168,85,247,0.1)"  iconColor="#a78bfa" delay={250} />
          <StatCard icon={AlertTriangle} label="Risk Level"   value={risk}       sub="Overall level"     iconBg={risk === 'Low' ? 'rgba(34,197,94,0.1)' : risk === 'Moderate' ? 'rgba(249,115,22,0.1)' : 'rgba(239,68,68,0.1)'} iconColor={risk === 'Low' ? '#4ade80' : risk === 'Moderate' ? '#fb923c' : '#f87171'} delay={350} />
        </div>

        {/* ── Quick actions ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          {[
            { icon: ScanLine, title: 'Upload Retinal Scan', desc: 'Analyze fundus images with AI deep learning model', route: '/upload', color: '#3b82f6', bg: 'rgba(37,99,235,0.1)' },
            { icon: FileText, title: 'View All Reports',    desc: `${totalScans} reports available — track your eye health history`, route: '/reports', color: '#a78bfa', bg: 'rgba(168,85,247,0.1)' },
          ].map(({ icon: Icon, title, desc, route, color, bg }) => (
            <div key={route} className="card anim-fade-up" style={{ cursor: 'pointer', transition: 'all 0.2s' }}
              onClick={() => navigate(route)}
              onMouseEnter={e => { e.currentTarget.style.borderColor = color + '40'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.transform = ''; }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, flexShrink: 0, background: bg, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={24} color={color} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#e8f0fe', marginBottom: '0.25rem' }}>{title}</div>
                  <div style={{ fontSize: '0.82rem', color: '#5a7a9a', lineHeight: 1.5 }}>{desc}</div>
                </div>
                <ChevronRight size={18} color="#2c4a6b" />
              </div>
            </div>
          ))}
        </div>

        {/* ── Recent reports table ── */}
        <div className="card anim-fade-up" style={{ animationDelay: '400ms', padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.5rem 1.75rem', borderBottom: '1px solid rgba(56,139,253,0.08)' }}>
            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#e8f0fe' }}>Recent Scans</div>
              <div style={{ fontSize: '0.78rem', color: '#3a5580', marginTop: 2 }}>Latest retinal analysis results</div>
            </div>
            <button onClick={() => navigate('/reports')} className="btn btn-outline btn-sm">
              View All <ChevronRight size={13} />
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Report ID</th>
                  <th>Date</th>
                  <th>Eye</th>
                  <th>DR Stage</th>
                  <th>Risk Level</th>
                  <th>Confidence</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {reports.slice(0, 5).map((r) => (
                  <tr key={r.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/reports/${r.id}`)}>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#60a5fa' }}>{r.id}</td>
                    <td>{formatDate(r.date)}</td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Eye size={13} color="#4a6080" /> {r.eye}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600, color: '#c8d8f0' }}>{r.drStage}</td>
                    <td><span className={riskBadge(r.riskLevel)}>{r.riskLevel}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div className="conf-bar" style={{ width: 80 }}>
                          <div className="conf-fill" style={{ width: `${r.confidence || 88}%` }} />
                        </div>
                        <span style={{ fontSize: '0.78rem', color: '#5a7a9a' }}>{r.confidence || 88}%</span>
                      </div>
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm" style={{ padding: '0.35rem 0.75rem' }}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
