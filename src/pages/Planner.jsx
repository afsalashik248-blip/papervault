import { useState } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { CalendarDays, Plus, Trash2, CheckCircle2, Circle, BookOpen, Target, Clock, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';

function ProgressRing({ progress, size = 60, strokeWidth = 5 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={radius} stroke="#e2e8f0" strokeWidth={strokeWidth} fill="none" />
        <circle cx={size/2} cy={size/2} r={radius} stroke="url(#grad)" strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} className="transition-all duration-700" />
        <defs><linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#6366f1"/><stop offset="100%" stopColor="#7c3aed"/></linearGradient></defs>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-bold text-slate-800">{progress}%</span>
      </div>
    </div>
  );
}

export default function Planner() {
  const { plans, plansLoading, createPlan, toggleDay, deletePlan, getProgress } = usePlanner();
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState('');
  const [chapters, setChapters] = useState('');
  const [examDate, setExamDate] = useState('');
  const [expanded, setExpanded] = useState({});
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    if (!subject || !chapters || !examDate) { setError('Please fill all fields'); return; }
    const ch = parseInt(chapters);
    if (isNaN(ch) || ch < 1) { setError('Chapters must be a positive number'); return; }
    const exam = new Date(examDate);
    const today = new Date(); today.setHours(0,0,0,0);
    if (exam <= today) { setError('Exam date must be in the future'); return; }
    
    setCreating(true);
    try {
      await createPlan(subject, ch, examDate);
      setSubject(''); setChapters(''); setExamDate(''); setShowForm(false);
    } catch (err) {
      setError('Failed to create plan. Please try again.');
    }
    setCreating(false);
  };

  const toggleExpand = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  const today = new Date().toISOString().split('T')[0];
  const minDate = new Date(); minDate.setDate(minDate.getDate()+1);

  return (
    <div className="min-h-[100dvh] bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900">Smart <span className="gradient-text">Study Planner</span></h1>
            <p className="text-slate-500 mt-1 text-sm sm:text-base">Create AI-powered study schedules with built-in revision days</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white text-sm font-semibold rounded-xl sm:rounded-2xl shadow-lg shadow-primary-500/25 transition-all w-full sm:w-auto">
            <Plus className="w-4 h-4 shrink-0" /> New Plan
          </button>
        </div>

        {/* Create Form */}
        {showForm && (
          <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-4 sm:p-6 mb-6 sm:mb-8 shadow-sm">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4 flex items-center gap-2"><Target className="w-5 h-5 text-primary-500 shrink-0" /> Create Study Plan</h2>
            {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</div>}
            <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div>
                <label htmlFor="planner-subject" className="block text-xs font-medium text-slate-600 mb-1.5">Subject</label>
                <input id="planner-subject" type="text" value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Mathematics" className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" maxLength={100} />
              </div>
              <div>
                <label htmlFor="planner-chapters" className="block text-xs font-medium text-slate-600 mb-1.5">Total Chapters</label>
                <input id="planner-chapters" type="number" min="1" max="500" value={chapters} onChange={e => setChapters(e.target.value)} placeholder="e.g. 15" className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
              </div>
              <div>
                <label htmlFor="planner-date" className="block text-xs font-medium text-slate-600 mb-1.5">Exam Date</label>
                <input id="planner-date" type="date" min={minDate.toISOString().split('T')[0]} value={examDate} onChange={e => setExamDate(e.target.value)} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
              </div>
              <div className="sm:col-span-3 flex flex-col sm:flex-row gap-3 mt-2 sm:mt-0">
                <button id="planner-create" type="submit" disabled={creating} className="flex-1 sm:flex-none flex justify-center items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-primary-500/25 transition-all disabled:opacity-60">
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {creating ? 'Generating…' : 'Generate Schedule'}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setError(''); }} className="px-4 py-2.5 text-sm text-slate-600 hover:text-slate-800 font-medium text-center">Cancel</button>
              </div>
            </form>
            <div className="mt-4 p-3 bg-primary-50 rounded-xl border border-primary-100">
              <p className="text-xs sm:text-sm text-primary-700 leading-relaxed"><strong>How it works:</strong> We calculate days until your exam, subtract 2 days for revision, then distribute chapters evenly across the remaining study days.</p>
            </div>
          </div>
        )}

        {/* Plans List */}
        {plansLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-primary-500">
            <Loader2 className="w-10 h-10 animate-spin mb-4" />
            <p className="text-sm font-medium text-slate-500">Loading your plans…</p>
          </div>
        ) : plans.length > 0 ? (
          <div className="space-y-4 sm:space-y-6">
            {plans.map(plan => {
              const progress = getProgress(plan);
              const isOpen = expanded[plan.id];
              const daysLeft = Math.ceil((new Date(plan.examDate) - new Date()) / (1000 * 60 * 60 * 24));
              return (
                <div key={plan.id} className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  {/* Plan Header */}
                  <div className="p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                      <div className="flex items-start justify-between w-full sm:w-auto">
                        <ProgressRing progress={progress} />
                        <div className="flex sm:hidden items-center gap-1 shrink-0">
                          <button onClick={() => toggleExpand(plan.id)} className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                            {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                          </button>
                          <button onClick={() => deletePlan(plan.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex-1 min-w-0 w-full">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">{plan.subject}</h3>
                          {daysLeft > 0 ? (
                            <span className="px-2 py-0.5 bg-amber-50 text-amber-600 text-[10px] sm:text-xs font-bold rounded-full flex items-center gap-1 shrink-0"><Clock className="w-3 h-3" />{daysLeft}d left</span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] sm:text-xs font-bold rounded-full shrink-0">Exam done</span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1 truncate">{plan.totalChapters} chapters · {plan.dailySchedule.length} days · Exam: {new Date(plan.examDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                        {/* Progress bar */}
                        <div className="w-full h-1.5 sm:h-2 bg-slate-100 rounded-full mt-3 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-primary-500 to-violet-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                      
                      <div className="hidden sm:flex items-center gap-2 shrink-0">
                        <button onClick={() => toggleExpand(plan.id)} className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors">
                          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                        <button onClick={() => deletePlan(plan.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Schedule Timeline */}
                  {isOpen && (
                    <div className="border-t border-slate-100 px-3 sm:px-6 py-3 sm:py-4 bg-slate-50/50">
                      <div className="space-y-2">
                        {plan.dailySchedule.map((day, i) => {
                          const isToday = day.date === today;
                          return (
                            <div key={i} className={`flex items-start sm:items-center gap-3 p-2.5 sm:p-3 rounded-lg sm:rounded-xl transition-all cursor-pointer
                              ${day.isCompleted ? 'bg-emerald-50 border border-emerald-200' : isToday ? 'bg-primary-50 border border-primary-200 shadow-sm' : 'bg-white border border-slate-200 hover:border-slate-300'}
                            `} onClick={() => toggleDay(plan.id, day.date)}>
                              <div className="mt-0.5 sm:mt-0 shrink-0">
                                {day.isCompleted ? (
                                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500" />
                                ) : (
                                  <Circle className="w-4 h-4 sm:w-5 sm:h-5 text-slate-300" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                  <p className={`text-xs sm:text-sm font-medium ${day.isCompleted ? 'text-emerald-700 line-through' : 'text-slate-800'}`}>
                                    {day.chaptersToCover}
                                  </p>
                                  {isToday && <span className="px-1.5 py-0.5 bg-primary-500 text-white text-[9px] sm:text-[10px] font-bold rounded">TODAY</span>}
                                  {day.isRevision && <span className="px-1.5 py-0.5 bg-violet-100 text-violet-600 text-[9px] sm:text-[10px] font-bold rounded">REVISION</span>}
                                </div>
                                <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">{new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : !showForm ? (
          <div className="text-center py-16 sm:py-20 px-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-5">
              <CalendarDays className="w-8 h-8 sm:w-10 sm:h-10 text-primary-400" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">No study plans yet</h2>
            <p className="text-sm sm:text-base text-slate-500 mb-6 max-w-sm mx-auto">Create your first smart study plan and let our algorithm build your perfect schedule.</p>
            <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white text-sm sm:text-base font-semibold rounded-xl sm:rounded-2xl shadow-lg shadow-primary-500/25 transition-all">
              <Plus className="w-4 h-4 shrink-0" /> Create Your First Plan
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
