import { useEffect, useState } from 'react';
import { ClipboardList, ChevronDown, ChevronUp, CheckCircle, Clock, AlertCircle, Phone, Bus } from 'lucide-react';
import API from '../api/axios';

const SCAN_STEPS = [
  { scan: 1, status: 'IN_MORNING',  label: 'IN Morning',  icon: '🌅' },
  { scan: 2, status: 'OUT_SCHOOL',  label: 'OUT School',  icon: '🏫' },
  { scan: 3, status: 'IN_EVENING',  label: 'IN Evening',  icon: '🌆' },
  { scan: 4, status: 'OUT_HOME',    label: 'OUT Home',    icon: '🏠' },
];

const formatTime = (ts) => {
  if (!ts) return '--:--';
  return new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
};

export default function Scans() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const fetchScans = async () => {
    try {
      setLoading(true);
      const res = await API.get('/scans/today');
      setData(res.data.data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to fetch scan data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScans();
  }, []);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (loading && !data.length) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="spinner !border-blue-200 !border-t-blue-500 !w-8 !h-8" style={{ width: 32, height: 32, borderWidth: 3 }} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <ClipboardList className="w-7 h-7 text-blue-500" />
            Today's Scans
          </h1>
          <p className="page-subtitle">Unified timeline of transit points across all students today</p>
        </div>
        <button onClick={fetchScans} className="btn-secondary text-sm py-2 px-4 whitespace-nowrap">
          Refresh List
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6 flex items-center gap-2 text-sm shadow-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {data.length === 0 ? (
        <div className="text-center py-12 text-slate-400 card border-dashed">
          <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>No registered students found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((student) => {
            const isExpanded = expandedId === student._id;
            const completedScansCount = student.scans.length;
            const isComplete = completedScansCount >= 4;

            return (
              <div 
                key={student._id} 
                className={`card bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden p-0 rounded-2xl ${
                  isExpanded ? 'ring-2 ring-blue-500/20' : ''
                }`}
              >
                {/* Accordion Header */}
                <button
                  onClick={() => toggleExpand(student._id)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between bg-white hover:bg-slate-50 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                    <span className="font-display font-bold text-slate-800 text-lg flex items-center gap-2">
                      {student.name}
                    </span>
                    <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                      <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-md">
                        <Bus className="w-3.5 h-3.5" />
                        {student.busNumber}
                      </span>
                      <span className="flex items-center gap-1 bg-blue-50 text-blue-600 px-2 py-1 rounded-md font-bold">
                        ID: {student.studentId}
                      </span>
                      {isComplete ? (
                        <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Complete (4/4)
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
                          <Clock className="w-3.5 h-3.5" />
                          Transit ({completedScansCount}/4)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-slate-400 p-1 bg-slate-50 rounded-full group-hover:bg-slate-100 transition-colors">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </button>

                {/* Accordion Body */}
                <div 
                  className={`border-t border-slate-50 bg-slate-50 transition-all duration-300 ease-in-out ${
                    isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
                  }`}
                >
                  <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {SCAN_STEPS.map((step) => {
                      // Find matching record
                      const record = student.scans.find(s => s.scanNumber === step.scan);
                      const isScanned = !!record;

                      return (
                        <div 
                          key={step.scan} 
                          className={`relative rounded-xl p-4 border bg-white shadow-sm flex flex-col justify-between ${
                            isScanned ? 'border-emerald-200' : 'border-slate-200 border-dashed opacity-60'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between mb-2">
                              <span className="text-2xl leading-none block">{step.icon}</span>
                              {isScanned ? (
                                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                              ) : (
                                <div className="w-5 h-5 rounded-full border-2 border-slate-200 shrink-0" />
                              )}
                            </div>
                            <p className="font-semibold text-slate-800 text-sm">{step.label}</p>
                            <p className="text-xs text-slate-400 mt-0.5 font-medium uppercase tracking-wider">
                              Phase {step.scan}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-slate-50">
                            {isScanned ? (
                              <div className="space-y-1">
                                <p className="text-xs text-slate-600 flex items-center gap-1.5 font-medium">
                                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                                  {formatTime(record.timestamp)}
                                </p>
                                <p className="text-[10px] flex items-center gap-1 font-medium">
                                  {record.smsSent ? (
                                    <span className="text-emerald-600 flex items-center gap-1"><Phone className="w-3 h-3"/> SMS Sent</span>
                                  ) : (
                                    <span className="text-slate-400 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> SMS Failed</span>
                                  )}
                                </p>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 text-xs text-slate-400 italic">
                                <Clock className="w-3 h-3" />
                                Pending...
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
