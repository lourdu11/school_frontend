import { useState } from 'react';
import {
  ScanLine, Sunrise, School, Sunset, Home,
  CheckCircle, XCircle, AlertCircle, Loader2, Hash
} from 'lucide-react';
import API from '../api/axios';

const SCAN_STEPS = [
  { scan: 1, status: 'IN_MORNING',  label: 'IN Morning',  icon: '🌅', desc: 'Student boards van',      color: 'from-emerald-400 to-green-500'   },
  { scan: 2, status: 'OUT_SCHOOL',  label: 'OUT School',  icon: '🏫', desc: 'Student reaches school', color: 'from-orange-400 to-amber-500'    },
  { scan: 3, status: 'IN_EVENING',  label: 'IN Evening',  icon: '🌆', desc: 'Student boards van back', color: 'from-blue-400 to-sky-500'        },
  { scan: 4, status: 'OUT_HOME',    label: 'OUT Home',    icon: '🏠', desc: 'Student reaches home',   color: 'from-violet-400 to-purple-500'   },
];

const STATUS_BADGE = {
  IN_MORNING:  'badge-morning',
  OUT_SCHOOL:  'badge-school',
  IN_EVENING:  'badge-evening',
  OUT_HOME:    'badge-home',
};

export default function Attendance() {
  const [studentId, setStudentId] = useState('');
  const [loading, setLoading]     = useState(false);
  const [result, setResult]       = useState(null);   // success data
  const [error, setError]         = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!studentId.trim()) return;

    setLoading(true);
    setResult(null);
    setError('');

    try {
      const res = await API.post('/attendance', { studentId: studentId.trim() });
      if (res.data.success) {
        setResult(res.data.data);
        setStudentId('');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError('');
    setStudentId('');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="page-title flex items-center gap-2">
          <ScanLine className="w-7 h-7 text-blue-500" />
          Mark Attendance
        </h1>
        <p className="page-subtitle">Status auto-detected based on today's scan count — no manual selection needed.</p>
      </div>

      {/* Scan progression info cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {SCAN_STEPS.map(({ scan, label, icon, desc, color }) => (
          <div
            key={scan}
            className={`bg-gradient-to-br ${color} rounded-2xl p-4 text-white text-center shadow-sm`}
          >
            <div className="text-2xl mb-1">{icon}</div>
            <p className="text-xs font-bold uppercase tracking-wide opacity-90">Scan {scan}</p>
            <p className="text-sm font-semibold mt-0.5">{label}</p>
            <p className="text-xs opacity-75 mt-1 leading-tight">{desc}</p>
          </div>
        ))}
      </div>

      {/* Scan form */}
      <div className="card mb-6">
        <h2 className="text-base font-semibold text-slate-700 mb-4 flex items-center gap-2">
          <Hash className="w-4 h-4 text-blue-500" />
          Enter Student ID
          <span className="text-xs text-slate-400 font-normal ml-auto">Phase 2: NFC auto-fills this</span>
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <ScanLine className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              id="attendance-student-id"
              type="text"
              value={studentId}
              onChange={(e) => { setStudentId(e.target.value); setError(''); setResult(null); }}
              placeholder="Enter Student ID (e.g. STU001)"
              required
              autoFocus
              className="form-input pl-12 text-lg py-4 font-medium"
            />
          </div>

          <button
            id="mark-attendance-btn"
            type="submit"
            disabled={loading || !studentId.trim()}
            className="btn-primary w-full py-4 text-base"
          >
            {loading
              ? <><span className="spinner" /> Sending SMS…</>
              : <><ScanLine className="w-5 h-5" /> Record Attendance</>
            }
          </button>
        </form>
      </div>

      {/* Success Result */}
      {result && (
        <div className="card border-l-4 border-emerald-400 animate-fade-in">
          <div className="flex items-start gap-4">
            <div className="bg-emerald-100 p-3 rounded-xl shrink-0">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-800 text-lg font-display">{result.studentName}</p>
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <span className={`badge ${STATUS_BADGE[result.status] || ''} text-sm px-3 py-1`}>
                  {SCAN_STEPS.find(s => s.status === result.status)?.icon} {result.status.replace('_', ' ')}
                </span>
                <span className="text-slate-500 text-sm font-medium">
                  Scan <strong className="text-slate-700">{result.scanNumber}/4</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 mt-3">
                {result.smsSent
                  ? <><CheckCircle className="w-4 h-4 text-emerald-500" /><span className="text-emerald-600 text-sm font-medium">SMS sent to parent</span></>
                  : <><XCircle className="w-4 h-4 text-red-400" /><span className="text-red-500 text-sm">SMS failed — attendance saved</span></>
                }
              </div>
              {result.scanNumber === 4 && (
                <div className="mt-3 bg-purple-50 border border-purple-200 rounded-xl px-4 py-2.5">
                  <p className="text-purple-700 text-sm font-semibold">🎉 All 4 scans completed for today!</p>
                </div>
              )}
            </div>
            <button onClick={handleReset} className="text-slate-400 hover:text-slate-600 transition text-xs shrink-0">
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-4 animate-fade-in">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Scan Failed</p>
            <p className="text-sm mt-0.5 opacity-90">{error}</p>
            <button onClick={handleReset} className="text-xs underline mt-2 opacity-75 hover:opacity-100">
              Try again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
