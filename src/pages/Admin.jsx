import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { addPaper, fetchPapers, deletePaper, getAllUsers, sanitize } from '../services/firestore';
import { Shield, Upload, FileText, Users, Crown, Plus, Trash2, Loader2, AlertCircle } from 'lucide-react';

export default function Admin() {
  const { isAdmin } = useAuth();
  const [form, setForm] = useState({ university: '', course: '', subject: '', year: '', isPremium: false, file: null });
  const [allPapers, setAllPapers] = useState([]);
  const [userStats, setUserStats] = useState({ total: 0, premium: 0 });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);

  // Load stats on mount
  useEffect(() => {
    (async () => {
      try {
        const [papers, users] = await Promise.all([fetchPapers(), getAllUsers()]);
        setAllPapers(papers);
        setUserStats({
          total: users.length,
          premium: users.filter(u => u.tier === 'premium').length,
        });
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      }
      setStatsLoading(false);
    })();
  }, []);

  if (!isAdmin) {
    return (
      <div className="min-h-[100dvh] bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center">
          <Shield className="w-14 h-14 sm:w-16 sm:h-16 text-red-300 mx-auto mb-4" />
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">Access Denied</h1>
          <p className="text-slate-500 text-sm sm:text-base">This page is restricted to administrators only.</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    const uni = sanitize(form.university);
    const course = sanitize(form.course);
    const subject = sanitize(form.subject);
    const year = form.year;

    if (!uni || !course || !subject || !year) { setError('Please fill in all fields.'); return; }
    if (!form.file) { setError('Please attach a file (PDF, Word, or PPT).'); return; }

    const extMatch = form.file.name.match(/\.(pdf|doc|docx|ppt|pptx)$/i);
    if (!extMatch) { setError('Invalid file type. Please upload a PDF, Word, or PPT file.'); return; }
    
    const fileExtension = extMatch[1].toLowerCase();
    const maxSize = 10 * 1024 * 1024;
    if (form.file.size > maxSize) { setError('File exceeds 10MB limit.'); return; }

    setUploading(true);
    try {
      const paper = await addPaper(
        { university: uni, course, subject, year, isPremium: form.isPremium },
        form.file
      );
      setAllPapers(prev => [paper, ...prev]);
      setForm({ university: '', course: '', subject: '', year: '', isPremium: false, file: null });
      // Reset file inputs
      document.querySelectorAll('input[type="file"]').forEach(el => { el.value = ''; });
      setSuccess('Paper uploaded successfully!');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.message || 'Upload failed. Check your Firebase Storage rules.');
    }
    setUploading(false);
  };

  const handleDelete = async (paper) => {
    if (!confirm(`Delete "${paper.subject}" (${paper.year})?`)) return;
    try {
      await deletePaper(paper.id, paper.fileUrl);
      setAllPapers(prev => prev.filter(p => p.id !== paper.id));
    } catch (err) {
      setError('Failed to delete paper.');
    }
  };

  const inputClass = "w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all";

  const stats = [
    { label: 'Total Users', value: statsLoading ? '…' : userStats.total.toLocaleString(), icon: <Users className="w-5 h-5" />, color: 'bg-primary-50 text-primary-600' },
    { label: 'Premium Users', value: statsLoading ? '…' : userStats.premium.toLocaleString(), icon: <Crown className="w-5 h-5" />, color: 'bg-amber-50 text-amber-600' },
    { label: 'Papers Uploaded', value: statsLoading ? '…' : allPapers.length.toLocaleString(), icon: <FileText className="w-5 h-5" />, color: 'bg-emerald-50 text-emerald-600' },
  ];

  return (
    <div className="min-h-[100dvh] bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-2">
            <Shield className="w-6 h-6 sm:w-7 sm:h-7 text-primary-500" /> Admin <span className="gradient-text">Panel</span>
          </h1>
          <p className="text-slate-500 mt-1 text-sm sm:text-base">Manage papers and view platform stats</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {stats.map((s, i) => (
            <div key={i} className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-4 sm:p-5">
              <div className={`w-9 h-9 sm:w-10 sm:h-10 ${s.color} rounded-lg sm:rounded-xl flex items-center justify-center mb-2 sm:mb-3`}>{s.icon}</div>
              <p className="text-xl sm:text-2xl font-bold text-slate-900">{s.value}</p>
              <p className="text-xs sm:text-sm text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Upload Form */}
        <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-4 sm:p-6 mb-6 sm:mb-8">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Upload className="w-5 h-5 text-primary-500" /> Upload Question Paper
          </h2>
          {success && <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-600">{success}</div>}
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-start gap-2"><AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />{error}</div>}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">University</label>
              <input type="text" value={form.university} onChange={e => setForm({ ...form, university: e.target.value })} placeholder="e.g. Delhi University" className={inputClass} maxLength={100} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Course</label>
              <input type="text" value={form.course} onChange={e => setForm({ ...form, course: e.target.value })} placeholder="e.g. B.Com (Hons)" className={inputClass} maxLength={100} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Subject</label>
              <input type="text" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Financial Accounting" className={inputClass} maxLength={100} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Year</label>
              <input type="number" min="1990" max="2099" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} placeholder="e.g. 2024" className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Document File (PDF, DOC, PPT) <span className="text-slate-400">(max 10MB)</span></label>
              <input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx" onChange={e => setForm({ ...form, file: e.target.files?.[0] || null })} className="w-full text-sm text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-600 hover:file:bg-primary-100 cursor-pointer" />
            </div>
            <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isPremium} onChange={e => setForm({ ...form, isPremium: e.target.checked })} className="w-4 h-4 text-primary-600 rounded border-slate-300 focus:ring-primary-500" />
                <span className="text-sm text-slate-700 flex items-center gap-1"><Crown className="w-3.5 h-3.5 text-amber-500" /> Premium Only</span>
              </label>
              <button type="submit" disabled={uploading} className="flex items-center gap-2 px-5 sm:px-6 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-primary-500/25 transition-all disabled:opacity-60">
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                {uploading ? 'Uploading…' : 'Upload Paper'}
              </button>
            </div>
          </form>
        </div>

        {/* Papers table */}
        {allPapers.length > 0 && (
          <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-4 sm:p-6">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4">All Papers ({allPapers.length})</h2>
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="w-full text-sm min-w-[500px]">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase">Subject</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase">University</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase hidden sm:table-cell">Course</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase">Year</th>
                    <th className="text-right py-3 px-2 text-xs font-semibold text-slate-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allPapers.map(p => (
                    <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-2 font-medium text-slate-800">
                        {p.subject}
                        {p.isPremium && <Crown className="w-3 h-3 text-amber-500 inline ml-1.5" />}
                      </td>
                      <td className="py-3 px-2 text-slate-600 truncate max-w-[150px]">{p.university}</td>
                      <td className="py-3 px-2 text-slate-600 hidden sm:table-cell truncate max-w-[120px]">{p.course}</td>
                      <td className="py-3 px-2 text-slate-600">{p.year}</td>
                      <td className="py-3 px-2 text-right">
                        <button onClick={() => handleDelete(p)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete paper">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
