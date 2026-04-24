import { useNavigate } from 'react-router-dom';
import { Eye, ChevronRight, FileText, Calendar, Upload, Filter } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useApp } from '../context/AppContext';
import { formatDate } from '../data/mockData';

const riskStyle = {
  Low:      { badge: 'badge badge-green',  dot: '#4ade80' },
  Mild:     { badge: 'badge badge-yellow', dot: '#facc15' },
  Moderate: { badge: 'badge badge-orange', dot: '#fb923c' },
  Severe:   { badge: 'badge badge-red',    dot: '#f87171' },
};

export default function ReportsPage() {
  const { reports } = useApp();
  const navigate    = useNavigate();

  return (
    <DashboardLayout title="My Reports" subtitle="All retinal scan history and analysis results">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#5a7a9a' }}>
              {reports.length} {reports.length === 1 ? 'report' : 'reports'} on record
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-ghost btn-sm"><Filter size={14} /> Filter</button>
            <button onClick={() => navigate('/upload')} className="btn btn-primary btn-sm">
              <Upload size={14} /> Upload Scan
            </button>
          </div>
        </div>

        {/* Reports table card */}
        {reports.length > 0 ? (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Report ID</th>
                    <th>Date</th>
                    <th>Eye Side</th>
                    <th>DR Stage</th>
                    <th>Risk Level</th>
                    <th>Confidence</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((r, i) => (
                    <tr key={r.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/reports/${r.id}`)}>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#60a5fa', fontWeight: 600 }}>{r.id}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Calendar size={13} color="#4a6080" />
                          <span>{formatDate(r.date)}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Eye size={13} color="#4a6080" /> {r.eye}
                        </div>
                      </td>
                      <td style={{ color: '#c8d8f0', fontWeight: 600 }}>{r.drStage}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: 7, height: 7, borderRadius: '50%', background: riskStyle[r.riskLevel]?.dot || '#60a5fa', flexShrink: 0 }} />
                          <span className={riskStyle[r.riskLevel]?.badge || 'badge badge-blue'} style={{ padding: '0.25rem 0.625rem' }}>
                            {r.riskLevel}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                          <div className="conf-bar" style={{ width: 72 }}>
                            <div className="conf-fill" style={{ width: `${r.confidence || 88}%` }} />
                          </div>
                          <span style={{ fontSize: '0.78rem', color: '#5a7a9a', minWidth: 30 }}>{r.confidence || 88}%</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-outline btn-sm" style={{ padding: '0.35rem 0.875rem' }}
                          onClick={e => { e.stopPropagation(); navigate(`/reports/${r.id}`); }}>
                          View <ChevronRight size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Empty state */
          <div className="card" style={{ padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ width: 72, height: 72, borderRadius: 20, background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(56,139,253,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <FileText size={32} color="#3b82f6" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#e8f0fe', marginBottom: '0.5rem' }}>No Reports Yet</h3>
            <p style={{ fontSize: '0.875rem', color: '#5a7a9a', marginBottom: '1.5rem' }}>
              Upload your first retinal fundus scan to generate an AI analysis report.
            </p>
            <button onClick={() => navigate('/upload')} className="btn btn-primary">
              <Upload size={16} /> Upload First Scan
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
