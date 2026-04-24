import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Eye, Calendar, User, Activity, AlertCircle,
  CheckCircle, Download, Printer, Clock,
  ArrowLeft, Droplets, Shield, ChevronRight
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useApp } from '../context/AppContext';
import { formatDate, drStageInfo } from '../data/mockData';

const riskBadge = { Low: 'badge badge-green', Mild: 'badge badge-yellow', Moderate: 'badge badge-orange', Severe: 'badge badge-red' };

export default function ReportViewPage() {
  const { id }          = useParams();
  const { patient, reports } = useApp();
  const navigate        = useNavigate();
  const [show, setShow] = useState(false);

  useEffect(() => { setTimeout(() => setShow(true), 80); }, []);

  const report = reports.find(r => r.id === id);
  const info   = report ? drStageInfo[report.drStage] : null;

  if (!report) return (
    <DashboardLayout title="Report Not Found">
      <div className="card" style={{ padding: '4rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <AlertCircle size={44} color="#ef4444" style={{ marginBottom: '1rem' }} />
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#e8f0fe', marginBottom: '0.5rem' }}>Report Not Found</h3>
        <p style={{ color: '#5a7a9a', marginBottom: '1.5rem' }}>This report ID doesn't exist in your records.</p>
        <button onClick={() => navigate('/reports')} className="btn btn-primary"><ArrowLeft size={15} /> Back to Reports</button>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout title="Report Details" subtitle={`Report ID: ${report.id}`}>
      <div style={{ maxWidth: 840, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

        {/* Top action bar */}
        <div className="no-print" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button onClick={() => navigate('/reports')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', color: '#5a7a9a', fontSize: '0.875rem' }}
            onMouseEnter={e => e.currentTarget.style.color = '#e8f0fe'}
            onMouseLeave={e => e.currentTarget.style.color = '#5a7a9a'}>
            <ArrowLeft size={15} /> Back to Reports
          </button>
          <div style={{ display: 'flex', gap: '0.625rem' }}>
            <button onClick={() => window.print()} className="btn btn-ghost btn-sm"><Printer size={14} /> Print</button>
            <button className="btn btn-outline btn-sm"><Download size={14} /> Download PDF</button>
          </div>
        </div>

        {/* ── Report header card ── */}
        <div className={`card anim-fade-up`} style={{ border: '1px solid rgba(56,139,253,0.22)' }}>
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.72rem', fontFamily: 'monospace', color: '#60a5fa', background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(56,139,253,0.2)', padding: '0.2rem 0.6rem', borderRadius: 6 }}>
                  {report.id}
                </span>
                <span className={riskBadge[report.riskLevel] || 'badge badge-blue'}>
                  {report.riskLevel} Risk
                </span>
              </div>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#e8f0fe', marginBottom: '1.5rem', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                Diabetic Retinopathy Screening Report
              </h1>

              {/* Info grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                {[
                  { icon: User,     label: 'Patient Name', value: `${patient.firstName} ${patient.lastName}` },
                  { icon: Activity, label: 'Patient ID',   value: patient.id },
                  { icon: Calendar, label: 'Report Date',  value: formatDate(report.date) },
                  { icon: Eye,      label: 'Eye Examined', value: report.eye },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} style={{ display: 'flex', gap: '0.75rem', padding: '0.875rem', borderRadius: 10, background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                    <Icon size={15} color="#3b82f6" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#2c4a6b', marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#c8d8f0' }}>{value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Image preview */}
            <div style={{ flexShrink: 0 }}>
              <div style={{
                width: 160, height: 160, borderRadius: 16, overflow: 'hidden',
                background: report.imageUrl ? '#000' : 'var(--bg-elevated)',
                border: '1px solid rgba(56,139,253,0.2)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              }}>
                {report.imageUrl
                  ? <img src={report.imageUrl} alt="Retinal scan" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  : <><Eye size={40} color="#1e3a5f" /><span style={{ fontSize: '0.7rem', color: '#2c4a6b', marginTop: '0.5rem' }}>No preview</span></>
                }
              </div>
              <p style={{ textAlign: 'center', fontSize: '0.7rem', color: '#2c4a6b', marginTop: '0.5rem' }}>Fundus image</p>
            </div>
          </div>
        </div>

        {/* ── Prediction results ── */}
        <div className="card anim-fade-up d-100">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#e8f0fe', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={16} color="#3b82f6" /> AI Prediction Results
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '1.25rem' }}>
            {[
              { label: 'DR Stage', val: report.drStage, isText: true },
              { label: 'Confidence', val: `${report.confidence || 88}%`, isText: true, showBar: true },
              { label: 'Risk Level', isRisk: true },
            ].map(({ label, val, isText, showBar, isRisk }) => (
              <div key={label} style={{ padding: '1.25rem', borderRadius: 12, background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.68rem', color: '#2c4a6b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.6rem' }}>{label}</div>
                {isRisk
                  ? <span className={riskBadge[report.riskLevel] || 'badge badge-blue'} style={{ fontSize: '0.85rem' }}>{report.riskLevel}</span>
                  : <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#e8f0fe' }}>{val}</div>
                }
                {showBar && (
                  <div className="conf-bar" style={{ marginTop: '0.75rem' }}>
                    <div className="conf-fill" style={{ width: `${report.confidence || 88}%` }} />
                  </div>
                )}
              </div>
            ))}
          </div>
          {info && (
            <p style={{ fontSize: '0.875rem', color: '#5a7a9a', lineHeight: 1.7, padding: '1rem', borderRadius: 10, background: 'rgba(11,24,41,0.5)', border: '1px solid var(--border-subtle)' }}>
              {info.description}
            </p>
          )}
        </div>

        {/* ── Follow-up & Sugar ── */}
        {info && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="anim-fade-up d-200">
            <div className="card" style={{ border: '1px solid rgba(168,85,247,0.15)', background: 'rgba(88,28,135,0.07)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <Clock size={15} color="#a78bfa" />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#a78bfa' }}>Follow-up Schedule</span>
              </div>
              <p style={{ fontSize: '0.875rem', color: '#6b5a8a', lineHeight: 1.6 }}>{info.frequency}</p>
            </div>
            <div className="card" style={{ border: '1px solid rgba(34,211,238,0.15)', background: 'rgba(14,102,140,0.07)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <Droplets size={15} color="#22d3ee" />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#22d3ee' }}>Blood Sugar Guidance</span>
              </div>
              <p style={{ fontSize: '0.875rem', color: '#3a7a8a', lineHeight: 1.6 }}>{info.sugarReminder}</p>
            </div>
          </div>
        )}

        {/* ── Dos & Don'ts ── */}
        {info && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="anim-fade-up d-300">
            <div className="card" style={{ border: '1px solid rgba(34,197,94,0.15)', background: 'rgba(5,46,22,0.15)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <CheckCircle size={15} color="#4ade80" />
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#4ade80' }}>Recommended Actions</span>
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {info.dos.map((d, i) => (
                  <li key={i} style={{ display: 'flex', gap: '0.6rem', fontSize: '0.825rem', color: '#6aad8a', lineHeight: 1.5 }}>
                    <span style={{ color: '#4ade80', flexShrink: 0 }}>✓</span>{d}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card" style={{ border: '1px solid rgba(239,68,68,0.15)', background: 'rgba(69,10,10,0.15)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <AlertCircle size={15} color="#f87171" />
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#f87171' }}>Precautions</span>
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {info.donts.map((d, i) => (
                  <li key={i} style={{ display: 'flex', gap: '0.6rem', fontSize: '0.825rem', color: '#ad7a7a', lineHeight: 1.5 }}>
                    <span style={{ color: '#f87171', flexShrink: 0 }}>✗</span>{d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* ── Disclaimer ── */}
        <div className="anim-fade-up d-400" style={{ display: 'flex', gap: '0.875rem', padding: '1.25rem', borderRadius: 12, background: 'rgba(11,24,41,0.5)', border: '1px solid var(--border-subtle)' }}>
          <Shield size={16} color="#3b82f6" style={{ flexShrink: 0, marginTop: 2 }} />
          <p style={{ fontSize: '0.78rem', color: '#2c4a6b', lineHeight: 1.6 }}>
            <strong style={{ color: '#3a5580' }}>Medical Disclaimer: </strong>
            This AI-generated report is intended for screening purposes only and does not replace professional medical advice.
            Please consult a qualified ophthalmologist for diagnosis and treatment planning.
          </p>
        </div>

      </div>
    </DashboardLayout>
  );
}
