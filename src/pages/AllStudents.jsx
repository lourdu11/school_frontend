import { useEffect, useState } from 'react';
import { Users, Edit2, Trash2, X, CheckCircle, Search, AlertCircle, Bus, GraduationCap } from 'lucide-react';
import API from '../api/axios';

const BUS_OPTIONS  = ['Bus 1', 'Bus 2', 'Bus 3', 'Bus 4', 'Bus 5'];
const CLASS_OPTIONS = Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`);

export default function AllStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  
  // Modals state
  const [editStudent, setEditStudent] = useState(null);
  const [deleteStudent, setDeleteStudent] = useState(null);
  
  // Form submission / api state
  const [submitting, setSubmitting] = useState(false);
  
  const fetchStudents = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/students');
      setStudents(data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { _id, ...updates } = editStudent;
      await API.put(`/student/${_id}`, updates);
      showSuccess('Student updated successfully!');
      setEditStudent(null);
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update student');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await API.delete(`/student/${deleteStudent._id}`);
      showSuccess(`Student ${deleteStudent.name} deleted successfully!`);
      setDeleteStudent(null);
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete student');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !students.length) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="spinner !border-blue-200 !border-t-blue-500 !w-8 !h-8" style={{ width: 32, height: 32, borderWidth: 3 }} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Users className="w-7 h-7 text-blue-500" />
            All Students
          </h1>
          <p className="page-subtitle">Manage all registered students in the system</p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6 flex items-center gap-2 text-sm shadow-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <p>{error}</p>
          <button onClick={() => setError(null)} className="ml-auto p-1 hover:bg-red-100 rounded-lg transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 mb-6 flex items-center gap-2 text-sm shadow-sm animate-fade-in">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <p>{successMsg}</p>
        </div>
      )}

      {/* Table Card */}
      <div className="card shadow-sm border border-slate-100 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="text-left py-4 px-4 text-slate-500 font-semibold uppercase tracking-wider text-xs">Name</th>
                <th className="text-left py-4 px-4 text-slate-500 font-semibold uppercase tracking-wider text-xs">Student ID</th>
                <th className="text-left py-4 px-4 text-slate-500 font-semibold uppercase tracking-wider text-xs">Bus No.</th>
                <th className="text-left py-4 px-4 text-slate-500 font-semibold uppercase tracking-wider text-xs">Class</th>
                <th className="text-left py-4 px-4 text-slate-500 font-semibold uppercase tracking-wider text-xs">Parent No.</th>
                <th className="text-right py-4 px-4 text-slate-500 font-semibold uppercase tracking-wider text-xs">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p>No students found.</p>
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student._id} className="hover:bg-slate-50 transition-colors group">
                    <td className="py-3 px-4 font-medium text-slate-800">{student.name}</td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-xs text-slate-500 bg-slate-100 border border-slate-200 rounded px-2 py-1">
                        {student.studentId}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{student.busNumber}</td>
                    <td className="py-3 px-4 text-slate-600">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-700">
                        {student.class}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-mono text-sm">{student.parentNumber}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setEditStudent(student)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Student"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteStudent(student)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editStudent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <h3 className="font-display font-bold text-lg text-slate-800 flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-blue-500" />
                Edit Student
              </h3>
              <button
                onClick={() => setEditStudent(null)}
                className="text-slate-400 hover:bg-slate-100 hover:text-slate-600 p-2 rounded-xl transition-all"
                disabled={submitting}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  className="w-full form-input bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl transition-all"
                  value={editStudent.name}
                  onChange={(e) => setEditStudent({ ...editStudent, name: e.target.value })}
                  disabled={submitting}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Student ID / NFC</label>
                  <input
                    required
                    type="text"
                    className="w-full form-input bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl transition-all font-mono text-sm"
                    value={editStudent.studentId}
                    onChange={(e) => setEditStudent({ ...editStudent, studentId: e.target.value })}
                    disabled={submitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Class</label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select
                      required
                      className="w-full form-input pl-10 bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl transition-all appearance-none"
                      value={editStudent.class}
                      onChange={(e) => setEditStudent({ ...editStudent, class: e.target.value })}
                      disabled={submitting}
                    >
                      <option value="">Select class</option>
                      {CLASS_OPTIONS.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Bus Number</label>
                  <div className="relative">
                    <Bus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select
                      required
                      className="w-full form-input pl-10 bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl transition-all appearance-none"
                      value={editStudent.busNumber}
                      onChange={(e) => setEditStudent({ ...editStudent, busNumber: e.target.value })}
                      disabled={submitting}
                    >
                      <option value="">Select bus</option>
                      {BUS_OPTIONS.map((b) => <option key={b}>{b}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Parent Mobile</label>
                  <input
                    required
                    type="tel"
                    pattern="[6-9][0-9]{9}"
                    title="10-digit Indian mobile number"
                    className="w-full form-input bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl transition-all"
                    value={editStudent.parentNumber}
                    onChange={(e) => setEditStudent({ ...editStudent, parentNumber: e.target.value })}
                    disabled={submitting}
                  />
                </div>
              </div>
              
              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditStudent(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary py-2 px-6 flex items-center justify-center min-w-[120px]"
                  disabled={submitting}
                >
                  {submitting ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteStudent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-slide-up text-center p-6">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="font-display font-bold text-lg text-slate-800 mb-2">Delete Student?</h3>
            <p className="text-sm text-slate-500 mb-6">
              Are you sure you want to delete <strong className="text-slate-700">{deleteStudent.name}</strong>? This action cannot be undone.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteStudent(null)}
                className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-red-500 hover:bg-red-600 active:bg-red-700 rounded-xl shadow-sm transition-all shadow-red-500/20"
                disabled={submitting}
              >
                {submitting ? 'Deleting...' : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
