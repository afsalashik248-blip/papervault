import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { subscribePapers, incrementDownloads } from '../services/firestore';
import { Search, Filter, FileDown, Lock, X, Crown, Eye, SlidersHorizontal, Loader2, Presentation, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Vault() {
  const { user, isAuthenticated, isPremium } = useAuth();
  const [papers, setPapers] = useState([]);
  const [papersLoading, setPapersLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterUni, setFilterUni] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Subscribe to real-time Firestore papers
  useEffect(() => {
    const unsub = subscribePapers((data) => {
      setPapers(data);
      setPapersLoading(false);
    });
    return unsub;
  }, []);

  // Derive unique filter options from live data
  const universities = [...new Set(papers.map(p => p.university).filter(Boolean))].sort();
  const coursesList = [...new Set(papers.map(p => p.course).filter(Boolean))].sort();
  const subjectsList = [...new Set(papers.map(p => p.subject).filter(Boolean))].sort();
  const yearsList = [...new Set(papers.map(p => p.year).filter(Boolean))].sort((a, b) => b - a);

  const filtered = papers.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !q || (p.subject||'').toLowerCase().includes(q) || (p.university||'').toLowerCase().includes(q) || (p.course||'').toLowerCase().includes(q);
    const matchUni = !filterUni || p.university === filterUni;
    const matchCourse = !filterCourse || p.course === filterCourse;
    const matchSubject = !filterSubject || p.subject === filterSubject;
    const matchYear = !filterYear || p.year === Number(filterYear);
    return matchSearch && matchUni && matchCourse && matchSubject && matchYear;
  });

  const clearFilters = () => { setFilterUni(''); setFilterCourse(''); setFilterSubject(''); setFilterYear(''); setSearch(''); };
  const activeFilters = [filterUni, filterCourse, filterSubject, filterYear, search].filter(Boolean).length;

  const handleViewFile = async (paper) => {
    if (paper.isPremium && !isPremium) { setShowModal(true); return; }
    const targetUrl = paper.fileUrl || paper.pdfUrl || paper.wordUrl;
    if (!targetUrl) return;
    if (user) { try { await incrementDownloads(user.uid); } catch {} }
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadFile = async (paper) => {
    if (!isAuthenticated || !isPremium) { setShowModal(true); return; }
    const targetUrl = paper.fileUrl || paper.pdfUrl || paper.wordUrl;
    if (!targetUrl) return;
    if (user) { try { await incrementDownloads(user.uid); } catch {} }
    
    // Force download by fetching blob and creating a local URL
    try {
      const response = await fetch(targetUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = paper.subject + (paper.fileExtension ? `.${paper.fileExtension}` : '');
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const getFileProps = (paper) => {
    // Legacy support
    if (paper.pdfUrl) return { label: 'View PDF', icon: Eye };
    if (paper.wordUrl) return { label: 'Download Word', icon: FileDown };

    const ext = paper.fileExtension || 'pdf';
    if (ext === 'doc' || ext === 'docx') return { label: 'Download Word', icon: FileDown };
    if (ext === 'ppt' || ext === 'pptx') return { label: 'Download PPT', icon: Presentation };
    return { label: 'View PDF', icon: Eye };
  };

  const selectClass = "w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all appearance-none cursor-pointer";

  return (
    <div className="min-h-[100dvh] bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900">The <span className="gradient-text">Vault</span></h1>
          <p className="text-slate-500 mt-1 text-sm sm:text-base">Browse and download previous year question papers</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
          {/* Sidebar Filters — Desktop */}
          <aside className="hidden lg:block w-64 xl:w-72 shrink-0">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sticky top-20">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 flex items-center gap-2"><Filter className="w-4 h-4 text-primary-500" /> Filters</h3>
                {activeFilters > 0 && <button onClick={clearFilters} className="text-xs text-primary-600 font-medium hover:text-primary-700">Clear all</button>}
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Board / University</label>
                  <select value={filterUni} onChange={e => setFilterUni(e.target.value)} className={selectClass}>
                    <option value="">All Universities</option>
                    {universities.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Course / Degree</label>
                  <select value={filterCourse} onChange={e => setFilterCourse(e.target.value)} className={selectClass}>
                    <option value="">All Courses</option>
                    {coursesList.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Subject</label>
                  <select value={filterSubject} onChange={e => setFilterSubject(e.target.value)} className={selectClass}>
                    <option value="">All Subjects</option>
                    {subjectsList.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Year</label>
                  <select value={filterYear} onChange={e => setFilterYear(e.target.value)} className={selectClass}>
                    <option value="">All Years</option>
                    {yearsList.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Search Bar */}
            <div className="flex gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search papers…"
                  className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl sm:rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all shadow-sm"
                />
              </div>
              <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden flex items-center gap-2 px-3 sm:px-4 py-3 bg-white border border-slate-200 rounded-xl sm:rounded-2xl text-sm font-medium text-slate-700 hover:bg-primary-50 hover:text-primary-600 transition-all shadow-sm shrink-0">
                <SlidersHorizontal className="w-4 h-4" />
                {activeFilters > 0 && <span className="w-5 h-5 bg-primary-500 text-white text-xs rounded-full flex items-center justify-center">{activeFilters}</span>}
              </button>
            </div>

            {/* Mobile Filters */}
            {showFilters && (
              <div className="lg:hidden bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-3 sm:p-4 mb-4 sm:mb-6">
                <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                  <select value={filterUni} onChange={e => setFilterUni(e.target.value)} className={selectClass}><option value="">All Universities</option>{universities.map(u => <option key={u} value={u}>{u}</option>)}</select>
                  <select value={filterCourse} onChange={e => setFilterCourse(e.target.value)} className={selectClass}><option value="">All Courses</option>{coursesList.map(c => <option key={c} value={c}>{c}</option>)}</select>
                  <select value={filterSubject} onChange={e => setFilterSubject(e.target.value)} className={selectClass}><option value="">All Subjects</option>{subjectsList.map(s => <option key={s} value={s}>{s}</option>)}</select>
                  <select value={filterYear} onChange={e => setFilterYear(e.target.value)} className={selectClass}><option value="">All Years</option>{yearsList.map(y => <option key={y} value={y}>{y}</option>)}</select>
                </div>
                {activeFilters > 0 && <button onClick={clearFilters} className="mt-3 text-xs text-primary-600 font-medium">Clear all filters</button>}
              </div>
            )}

            {/* Loading */}
            {papersLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-500 mb-4">{filtered.length} paper{filtered.length !== 1 ? 's' : ''} found</p>

                {filtered.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
                    {filtered.map(paper => (
                      <div key={paper.id} className="group bg-white rounded-xl sm:rounded-2xl border border-slate-200 hover:border-primary-200 hover:shadow-lg transition-all duration-300 overflow-hidden">
                        <div className="p-4 sm:p-5">
                          <div className="flex items-start justify-between mb-3">
                            <span className="px-2.5 py-1 bg-primary-50 text-primary-600 text-xs font-semibold rounded-lg">{paper.year}</span>
                            {paper.isPremium && <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-600 text-xs font-bold rounded-full"><Crown className="w-3 h-3" />PRO</span>}
                          </div>
                          <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-1 group-hover:text-primary-700 transition-colors line-clamp-2">{paper.subject}</h3>
                          <p className="text-sm text-slate-500 truncate">{paper.course}</p>
                          <p className="text-xs text-slate-400 mt-0.5 truncate">{paper.university}</p>
                        </div>
                        <div className="flex border-t border-slate-100">
                          <button
                            onClick={() => handleViewFile(paper)}
                            disabled={!(paper.fileUrl || paper.pdfUrl || paper.wordUrl)}
                            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 sm:py-3 text-xs sm:text-sm font-medium border-r border-slate-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${paper.isPremium && !isPremium ? 'text-slate-500 hover:bg-slate-50' : 'text-primary-600 hover:bg-primary-50'}`}
                          >
                            {paper.isPremium && !isPremium ? <Lock className="w-3.5 h-3.5 text-slate-400" /> : <Eye className="w-4 h-4" />}
                            {paper.isPremium && !isPremium ? 'Locked' : 'View'}
                          </button>
                          <button
                            onClick={() => handleDownloadFile(paper)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 sm:py-3 text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                          >
                            {isPremium ? <FileDown className="w-4 h-4 text-emerald-500" /> : <Lock className="w-3.5 h-3.5 text-slate-400" />}
                            {isPremium ? 'Download' : 'Pro Only'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 sm:py-16">
                    <Search className="w-10 sm:w-12 h-10 sm:h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-base sm:text-lg font-semibold text-slate-700">No papers found</p>
                    <p className="text-sm text-slate-400 mt-1">Try adjusting your filters or search term</p>
                    <button onClick={clearFilters} className="mt-4 px-4 py-2 bg-primary-50 text-primary-600 text-sm font-medium rounded-xl hover:bg-primary-100 transition-colors">Clear all filters</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Premium Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-sm sm:max-w-md w-full p-6 sm:p-8 relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowModal(false)} className="absolute top-3 right-3 sm:top-4 sm:right-4 text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            <div className="text-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-5 shadow-lg shadow-amber-500/25">
                <Crown className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">Upgrade to Premium</h2>
              <p className="text-slate-500 mb-6 text-sm sm:text-base">Unlock Word document downloads and advanced features starting at just ₹49/month.</p>
              <Link to="/pricing" onClick={() => setShowModal(false)} className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold rounded-xl sm:rounded-2xl shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 transition-all text-sm sm:text-base">
                View Plans <Crown className="w-4 h-4" />
              </Link>
              <p className="text-xs text-slate-400 mt-4">Free users can view and download all PDFs</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
