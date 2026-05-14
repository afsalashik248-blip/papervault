import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePlanner } from '../context/PlannerContext';
import { getUserProfile } from '../services/firestore';
import { Library, CalendarDays, Download, Clock, ArrowRight, BookOpen, TrendingUp, CheckCircle2, Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { user, isPremium, refreshProfile } = useAuth();
  const { plans, plansLoading, getTodayTasks, getProgress } = usePlanner();
  const todayTasks = getTodayTasks();
  const [downloadsCount, setDownloadsCount] = useState(user?.downloadsCount || 0);

  // Refresh downloads count from Firestore
  useEffect(() => {
    if (user?.uid) {
      getUserProfile(user.uid).then(p => {
        if (p) setDownloadsCount(p.downloadsCount || 0);
      });
    }
  }, [user?.uid]);

  const nextExam = plans.length > 0
    ? plans.reduce((nearest, plan) => {
        const d = Math.ceil((new Date(plan.examDate) - new Date()) / (1000 * 60 * 60 * 24));
        return d > 0 && d < nearest.days ? { days: d, subject: plan.subject } : nearest;
      }, { days: Infinity, subject: '' })
    : null;

  const displayName = user?.name || user?.email?.split('@')[0] || 'Student';

  return (
    <div className="min-h-[100dvh] bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Welcome */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900">
            Welcome back, <span className="gradient-text">{displayName}</span> 👋
          </h1>
          <p className="text-slate-500 mt-1 text-sm sm:text-base">Here's your study overview for today.</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {[
            { label: 'Papers Downloaded', value: downloadsCount, icon: <Download className="w-5 h-5" />, bg: 'bg-primary-50', iconColor: 'text-primary-600' },
            { label: 'Active Plans', value: plansLoading ? '…' : plans.length, icon: <CalendarDays className="w-5 h-5" />, bg: 'bg-violet-50', iconColor: 'text-violet-600' },
            { label: 'Next Exam In', value: nextExam && nextExam.days !== Infinity ? `${nextExam.days}d` : 'N/A', icon: <Clock className="w-5 h-5" />, bg: 'bg-amber-50', iconColor: 'text-amber-600' },
            { label: 'Account Tier', value: isPremium ? 'Premium' : 'Free', icon: <TrendingUp className="w-5 h-5" />, bg: isPremium ? 'bg-amber-50' : 'bg-slate-100', iconColor: isPremium ? 'text-amber-600' : 'text-slate-600' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-3.5 sm:p-5 hover:shadow-md transition-shadow">
              <div className={`w-8 h-8 sm:w-10 sm:h-10 ${stat.bg} rounded-lg sm:rounded-xl flex items-center justify-center mb-2 sm:mb-3`}>
                <span className={stat.iconColor}>{stat.icon}</span>
              </div>
              <p className="text-lg sm:text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Today's Tasks */}
          <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4 sm:mb-5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Today's Goals
              </h2>
              <Link to="/planner" className="text-xs sm:text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">Planner <ArrowRight className="w-3 h-3" /></Link>
            </div>
            {plansLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 text-primary-400 animate-spin" /></div>
            ) : todayTasks.length > 0 ? (
              <div className="space-y-2 sm:space-y-3">
                {todayTasks.map((task, i) => (
                  <div key={i} className={`flex items-center gap-3 p-2.5 sm:p-3 rounded-lg sm:rounded-xl border ${task.isCompleted ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
                    <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 ${task.isCompleted ? 'bg-emerald-500 text-white' : 'bg-primary-100 text-primary-600'}`}>
                      {task.isCompleted ? <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs sm:text-sm font-medium ${task.isCompleted ? 'text-emerald-700 line-through' : 'text-slate-800'}`}>{task.subject}</p>
                      <p className="text-[10px] sm:text-xs text-slate-500 truncate">{task.chaptersToCover}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 sm:py-8 text-slate-400">
                <CalendarDays className="w-8 sm:w-10 h-8 sm:h-10 mx-auto mb-2 opacity-50" />
                <p className="text-xs sm:text-sm">No tasks for today</p>
                <Link to="/planner" className="text-xs sm:text-sm text-primary-600 font-medium mt-1 inline-block">Create a study plan →</Link>
              </div>
            )}
          </div>

          {/* Active Plans Progress */}
          <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4 sm:mb-5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary-500" /> Plan Progress
              </h2>
            </div>
            {plansLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 text-primary-400 animate-spin" /></div>
            ) : plans.length > 0 ? (
              <div className="space-y-3 sm:space-y-4">
                {plans.slice(0, 4).map(plan => {
                  const progress = getProgress(plan);
                  return (
                    <div key={plan.id} className="p-2.5 sm:p-3 bg-slate-50 rounded-lg sm:rounded-xl border border-slate-200">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">{plan.subject}</p>
                        <span className="text-xs font-bold text-primary-600 shrink-0 ml-2">{progress}%</span>
                      </div>
                      <div className="w-full h-1.5 sm:h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-primary-500 to-violet-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                      </div>
                      <p className="text-[10px] sm:text-xs text-slate-400 mt-1.5">Exam: {new Date(plan.examDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6 sm:py-8 text-slate-400">
                <TrendingUp className="w-8 sm:w-10 h-8 sm:h-10 mx-auto mb-2 opacity-50" />
                <p className="text-xs sm:text-sm">No active plans yet</p>
                <Link to="/planner" className="text-xs sm:text-sm text-primary-600 font-medium mt-1 inline-block">Create your first plan →</Link>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-4 sm:mt-6">
          <Link to="/vault" className="group flex items-center gap-3 sm:gap-4 p-4 sm:p-5 bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl sm:rounded-2xl text-white hover:shadow-xl hover:shadow-primary-500/25 transition-all hover:-translate-y-0.5">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/15 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0"><Library className="w-5 h-5 sm:w-6 sm:h-6" /></div>
            <div className="min-w-0"><p className="font-semibold text-sm sm:text-base">Browse The Vault</p><p className="text-xs sm:text-sm text-primary-100 truncate">Search question papers</p></div>
            <ArrowRight className="w-5 h-5 ml-auto shrink-0 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link to="/planner" className="group flex items-center gap-3 sm:gap-4 p-4 sm:p-5 bg-gradient-to-r from-violet-600 to-purple-700 rounded-xl sm:rounded-2xl text-white hover:shadow-xl hover:shadow-violet-500/25 transition-all hover:-translate-y-0.5">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/15 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0"><CalendarDays className="w-5 h-5 sm:w-6 sm:h-6" /></div>
            <div className="min-w-0"><p className="font-semibold text-sm sm:text-base">Smart Planner</p><p className="text-xs sm:text-sm text-violet-100 truncate">Create a study schedule</p></div>
            <ArrowRight className="w-5 h-5 ml-auto shrink-0 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
