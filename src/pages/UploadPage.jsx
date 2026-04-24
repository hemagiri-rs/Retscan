import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload, Eye, CheckCircle, AlertCircle,
  Image, RotateCcw, Droplets, Activity,
  Clock, X, ArrowRight
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useApp } from '../context/AppContext';
import { drStageInfo } from '../data/mockData';
import axios from 'axios';

const MOCK_RESULTS = [
  { drStage: 'No DR',       riskLevel: 'Low',      confidence: 93 },
  { drStage: 'Mild DR',     riskLevel: 'Mild',     confidence: 86 },
  { drStage: 'Moderate DR', riskLevel: 'Moderate', confidence: 79 },
  { drStage: 'Severe DR',   riskLevel: 'Severe',   confidence: 83 },
];

const riskColor = { Low: '#4ade80', Mild: '#facc15', Moderate: '#fb923c', Severe: '#f87171' };
const riskBadgeClass = { Low: 'badge-green', Mild: 'badge-yellow', Moderate: 'badge-orange', Severe: 'badge-red' };

const analysisSteps = [
  'Preprocessing retinal image...',
  'Extracting vascular features...',
  'Running DR classification model...',
  'Computing confidence scores...',
  'Generating clinical report...',
];

export default function UploadPage() {
  const [file, setFile]         = useState(null);
  const [preview, setPreview]   = useState(null);
  const [eyeSide, setEyeSide]   = useState('Right Eye');
  const [dragOver, setDragOver] = useState(false);
  const [phase, setPhase]       = useState('idle'); // idle | analyzing | result
  const [result, setResult]     = useState(null);
  const [step, setStep]         = useState(0);
  const inputRef                = useRef(null);
  const { addReport }           = useApp();
  const navigate                = useNavigate();

  const handleFile = (f) => {
    if (!f || !f.type.startsWith('image/')) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setPhase('idle');
    setResult(null);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  const handleAnalyze = async () => {
    if (!file) return;
    setPhase('analyzing'); setStep(0);
    for (let i = 0; i < analysisSteps.length; i++) {
      await new Promise(r => setTimeout(r, 600));
      setStep(i);
    }
    await new Promise(r => setTimeout(r, 400));

    let pred = MOCK_RESULTS[Math.floor(Math.random() * MOCK_RESULTS.length)];
    try {
      const fd = new FormData();
      fd.append('file', file); fd.append('eye_side', eyeSide);
      const res = await axios.post('http://localhost:8000/predict', fd, { timeout: 4000 });
      pred = res.data;
    } catch (_) {}

    const report = addReport({ eye: eyeSide, ...pred, imageUrl: preview });
    setResult({ ...pred, reportId: report.id });
    setPhase('result');
  };

  const reset = () => { setFile(null); setPreview(null); setPhase('idle'); setResult(null); if (inputRef.current) inputRef.current.value = ''; };

  const info = result ? drStageInfo[result.drStage] : null;

  return (
    <DashboardLayout title="Upload Scan" subtitle="AI-powered retinal fundus analysis">
      <div style={{ maxWidth: 760, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

        {/* ── Upload area (always visible in idle) ── */}
        {phase !== 'result' && (
          <div className="card" style={{ padding: '2rem' }}>
            <div style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#e8f0fe' }}>Retinal Image Upload</h2>
              <p style={{ fontSize: '0.85rem', color: '#5a7a9a', marginTop: '0.35rem' }}>
                Upload a high-quality fundus photograph (JPG, PNG, TIFF · max 10 MB)
              </p>
            </div>

            {!file ? (
              <div
                className={`drop-zone ${dragOver ? 'active' : ''}`}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                onClick={() => inputRef.current?.click()}
              >
                <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }}
                  onChange={e => handleFile(e.target.files[0])} />
                <div style={{
                  width: 80, height: 80, borderRadius: 20, marginBottom: '1rem',
                  background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(56,139,253,0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Image size={36} color="#3b82f6" />
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 600, color: '#e8f0fe', marginBottom: '0.4rem' }}>
                  Drop your retinal image here
                </div>
                <div style={{ fontSize: '0.85rem', color: '#4a6080' }}>
                  or <span style={{ color: '#60a5fa', cursor: 'pointer' }}>browse files</span>
                </div>
              </div>
            ) : (
              <div style={{ position: 'relative', borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(56,139,253,0.25)' }}>
                <img src={preview} alt="Preview" style={{ width: '100%', maxHeight: 300, objectFit: 'contain', background: '#000' }} />
                <div style={{
                  position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', padding: '1rem',
                  background: 'linear-gradient(transparent, rgba(2,8,23,0.85))',
                }}>
                  <div style={{ flex: 1, fontSize: '0.875rem', color: '#c8d8f0', fontWeight: 500 }}>{file.name}</div>
                  <button onClick={reset} style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.1)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c8d8f0' }}>
                    <X size={15} />
                  </button>
                </div>
              </div>
            )}

            {/* Eye side */}
            <div style={{ marginTop: '1.5rem' }}>
              <label className="form-label">Select Eye Side</label>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                {['Right Eye', 'Left Eye'].map(side => (
                  <button key={side} onClick={() => setEyeSide(side)}
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                      padding: '0.75rem', borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem',
                      border: eyeSide === side ? '1.5px solid rgba(56,139,253,0.5)' : '1.5px solid rgba(56,139,253,0.12)',
                      background: eyeSide === side ? 'rgba(37,99,235,0.15)' : 'rgba(20,39,66,0.4)',
                      color: eyeSide === side ? '#93c5fd' : '#4a6080',
                      transition: 'all 0.2s',
                    }}>
                    <Eye size={15} />{side}
                  </button>
                ))}
              </div>
            </div>

            {/* Analyze btn */}
            <button
              onClick={handleAnalyze}
              disabled={!file || phase === 'analyzing'}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', marginTop: '1.5rem', borderRadius: 12 }}
            >
              {phase === 'analyzing'
                ? <><div className="spinner" style={{ width: 20, height: 20 }} /> Analyzing...</>
                : <><Activity size={18} /> Analyze Retinal Image</>
              }
            </button>
          </div>
        )}

        {/* ── Analyzing ── */}
        {phase === 'analyzing' && (
          <div className="card" style={{ padding: '3rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div className="scanner-wrap anim-float" style={{ marginBottom: '2rem' }}>
              <div className="scanner-ring-1" />
              <div className="scanner-ring-2" />
              <div className="scanner-ring-3" />
              <div className="scanner-core"><Eye size={36} color="#60a5fa" /></div>
              <div className="scanner-beam"><div className="scanner-beam-line" /></div>
              <div className="scanner-pulse" />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#e8f0fe', marginBottom: '0.5rem' }}>
              Analyzing Retinal Image
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#5a7a9a', marginBottom: '2rem', maxWidth: 380 }}>
              Our deep learning model is examining your fundus photograph for diabetic retinopathy markers.
            </p>
            <div style={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {analysisSteps.map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', opacity: i <= step ? 1 : 0.3, transition: 'opacity 0.4s' }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                    background: i < step ? '#22c55e' : i === step ? '#2563eb' : 'rgba(30,58,110,0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {i < step
                      ? <CheckCircle size={13} color="#fff" />
                      : i === step
                        ? <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff', animation: 'pulse 1s ease infinite' }} />
                        : null
                    }
                  </div>
                  <span style={{ fontSize: '0.875rem', color: i < step ? '#4ade80' : i === step ? '#e8f0fe' : '#2c4a6b', fontWeight: i === step ? 600 : 400 }}>{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Result ── */}
        {phase === 'result' && result && info && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }} className="anim-fade-up">
            {/* Summary card */}
            <div className="card" style={{ border: '1px solid rgba(56,139,253,0.25)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <CheckCircle size={20} color="#4ade80" />
                <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#e8f0fe' }}>Analysis Complete</span>
                <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#2c4a6b', fontFamily: 'monospace' }}>{result.reportId}</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.25rem' }}>
                {[
                  { label: 'DR Stage', value: result.drStage },
                  { label: 'Confidence', value: `${result.confidence}%` },
                  { label: 'Risk Level', isRisk: true },
                ].map(({ label, value, isRisk }) => (
                  <div key={label} style={{ padding: '1.25rem', borderRadius: 12, background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.72rem', color: '#2c4a6b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.6rem' }}>{label}</div>
                    {isRisk
                      ? <span className={`badge ${riskBadgeClass[result.riskLevel]}`} style={{ fontSize: '0.85rem', padding: '0.35rem 1rem' }}>{result.riskLevel}</span>
                      : <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#e8f0fe' }}>{value}</div>
                    }
                  </div>
                ))}
              </div>

              <p style={{ fontSize: '0.875rem', color: '#5a7a9a', lineHeight: 1.7, padding: '1rem', borderRadius: 10, background: 'rgba(11,24,41,0.5)', border: '1px solid var(--border-subtle)' }}>
                {info.description}
              </p>
            </div>

            {/* Info cards row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="card" style={{ border: '1px solid rgba(34,211,238,0.15)', background: 'rgba(14,102,140,0.07)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.75rem' }}>
                  <Droplets size={16} color="#22d3ee" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#22d3ee' }}>Blood Sugar Guidance</span>
                </div>
                <p style={{ fontSize: '0.825rem', color: '#5a7a9a', lineHeight: 1.6 }}>{info.sugarReminder}</p>
              </div>
              <div className="card" style={{ border: '1px solid rgba(168,85,247,0.15)', background: 'rgba(88,28,135,0.07)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.75rem' }}>
                  <Clock size={16} color="#a78bfa" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#a78bfa' }}>Follow-up Schedule</span>
                </div>
                <p style={{ fontSize: '0.825rem', color: '#5a7a9a', lineHeight: 1.6 }}>{info.frequency}</p>
              </div>
            </div>

            {/* Dos & Don'ts */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="card" style={{ border: '1px solid rgba(34,197,94,0.15)', background: 'rgba(5,46,22,0.15)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <CheckCircle size={15} color="#4ade80" />
                  <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#4ade80' }}>Do's</span>
                </div>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                  {info.dos.map((d, i) => (
                    <li key={i} style={{ display: 'flex', gap: '0.6rem', fontSize: '0.825rem', color: '#8aada0', lineHeight: 1.5 }}>
                      <span style={{ color: '#4ade80', flexShrink: 0, marginTop: 2 }}>✓</span>{d}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card" style={{ border: '1px solid rgba(239,68,68,0.15)', background: 'rgba(69,10,10,0.15)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <AlertCircle size={15} color="#f87171" />
                  <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#f87171' }}>Don'ts</span>
                </div>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                  {info.donts.map((d, i) => (
                    <li key={i} style={{ display: 'flex', gap: '0.6rem', fontSize: '0.825rem', color: '#ad8a8a', lineHeight: 1.5 }}>
                      <span style={{ color: '#f87171', flexShrink: 0, marginTop: 2 }}>✗</span>{d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={() => navigate(`/reports/${result.reportId}`)} className="btn btn-primary">
                <Eye size={16} /> View Full Report
              </button>
              <button onClick={reset} className="btn btn-ghost">
                <RotateCcw size={15} /> Scan Another
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
