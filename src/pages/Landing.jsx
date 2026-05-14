import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  BookOpen, Search, FileDown, CalendarDays, ArrowRight,
  CheckCircle2, Users, TrendingUp, Sparkles, Shield, Zap, Star
} from 'lucide-react';

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 sm:pt-32 sm:pb-40 overflow-hidden animate-fade-in bg-gradient-to-br from-primary-950 via-primary-900 to-slate-900">
        {/* Background decorations */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-600/5 rounded-full blur-3xl" />
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500/10 border border-primary-500/20 rounded-full mb-8 animate-float">
              <Sparkles className="w-4 h-4 text-primary-400" />
              <span className="text-sm font-medium text-primary-300">Trusted by 10,000+ students</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white leading-tight mb-6">
              A Smart{' '}
              <span className="bg-gradient-to-r from-primary-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                Question Bank
              </span>
              <br />& Study Planner
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-4 leading-relaxed">
              Stop wasting hours hunting for previous year papers. Access organized question banks,
              download in any format, and plan your study schedule — all in one place.
            </p>

            <p className="text-base text-primary-300/80 font-medium mb-10">
              Save up to <span className="text-primary-300 font-bold">12 hours</span> of search time every week.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to={isAuthenticated ? '/vault' : '/signup'}
                className="group flex items-center gap-2 px-8 py-4 text-base font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 rounded-2xl shadow-2xl shadow-primary-500/30 hover:shadow-primary-500/50 transition-all duration-300 hover:-translate-y-0.5"
              >
                Get Started for Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/vault"
                className="flex items-center gap-2 px-8 py-4 text-base font-semibold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-2xl transition-all duration-300"
              >
                <Search className="w-5 h-5" />
                Browse Papers
              </Link>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 mt-14 pt-10 border-t border-white/10">
              {[
                { value: '500+', label: 'Question Papers' },
                { value: '50+', label: 'Universities' },
                { value: '10K+', label: 'Happy Students' },
                { value: '4.9★', label: 'User Rating' },
              ].map(stat => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</p>
                  <p className="text-sm text-slate-400 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 50L48 45C96 40 192 30 288 35C384 40 480 60 576 65C672 70 768 60 864 50C960 40 1056 30 1152 35C1248 40 1344 60 1392 70L1440 80V100H0V50Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 sm:py-28 bg-white">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-slide-up">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-sm font-semibold mb-8 animate-pulse-glow">
              <Zap className="w-3.5 h-3.5" /> Core Features
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Everything you need to{' '}
              <span className="gradient-text">ace your exams</span>
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              Three powerful pillars designed to transform your exam preparation journey.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <BookOpen className="w-7 h-7" />,
                title: 'Organized Question Bank',
                desc: 'Access 500+ previous year papers from top Indian universities and boards, neatly categorized by subject, year, and course.',
                color: 'from-primary-500 to-primary-700',
                bgColor: 'bg-primary-50',
                iconColor: 'text-primary-600',
              },
              {
                icon: <FileDown className="w-7 h-7" />,
                title: 'Download PDF & Word',
                desc: 'Get papers in PDF for quick review or Word format for easy editing and note-making. Premium users get unlimited Word downloads.',
                color: 'from-emerald-500 to-emerald-700',
                bgColor: 'bg-emerald-50',
                iconColor: 'text-emerald-600',
              },
              {
                icon: <CalendarDays className="w-7 h-7" />,
                title: 'Smart Study Planner',
                desc: 'Enter your exam date and chapters — our algorithm creates a day-by-day study plan with built-in revision days. Track your progress visually.',
                color: 'from-violet-500 to-violet-700',
                bgColor: 'bg-violet-50',
                iconColor: 'text-violet-600',
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="group relative p-8 bg-white rounded-3xl border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`w-14 h-14 ${feature.bgColor} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <div className={feature.iconColor}>{feature.icon}</div>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-500 leading-relaxed">{feature.desc}</p>
                <div className={`absolute bottom-0 left-8 right-8 h-1 bg-gradient-to-r ${feature.color} rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Validation Banner */}
      <section className="py-16 bg-gradient-to-r from-primary-600 to-violet-600 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                The numbers speak for themselves
              </h2>
              <p className="text-lg text-primary-100 leading-relaxed">
                Our survey of 500+ students revealed a clear need for an organized, centralized platform for exam preparation.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 mt-20 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              {[
                { value: '85%', label: 'Struggle finding organized papers', icon: <Search className="w-5 h-5" /> },
                { value: '90%', label: 'Want a centralized platform', icon: <Users className="w-5 h-5" /> },
                { value: '12hrs', label: 'Average search time saved weekly', icon: <TrendingUp className="w-5 h-5" /> },
                { value: '95%', label: 'Would recommend to peers', icon: <Star className="w-5 h-5" /> },
              ].map((stat, i) => (
                <div key={i} className="p-5 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/10">
                  <div className="text-white/70 mb-2">{stat.icon}</div>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                  <p className="text-sm text-primary-100 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 sm:py-28 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 text-sm font-semibold rounded-full mb-4">
              <CheckCircle2 className="w-3.5 h-3.5" /> Simple Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Get started in <span className="gradient-text">3 easy steps</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Sign Up Free', desc: 'Create your account in seconds. No credit card required.' },
              { step: '02', title: 'Search & Download', desc: 'Find papers by university, subject, or year. Download in PDF or Word.' },
              { step: '03', title: 'Plan & Conquer', desc: 'Use our Smart Planner to create a personalized study schedule.' },
            ].map((item, i) => (
              <div key={i} className="relative p-8 bg-white rounded-3xl shadow-sm border border-slate-200">
                <span className="text-5xl font-black text-primary-100">{item.step}</span>
                <h3 className="text-xl font-bold text-slate-900 mt-4 mb-2">{item.title}</h3>
                <p className="text-slate-500">{item.desc}</p>
                {i < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center z-10">
                    <ArrowRight className="w-4 h-4 text-primary-600" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="p-12 sm:p-16 bg-gradient-to-br from-primary-950 via-primary-900 to-slate-900 rounded-[2rem] relative overflow-hidden">
            <div className="absolute inset-0">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/20 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-500/20 rounded-full blur-3xl" />
            </div>
            <div className="relative">
              <Shield className="w-12 h-12 text-primary-400 mx-auto mb-6" />
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to ace your next exam?
              </h2>
              <p className="text-lg text-slate-300 mb-8 max-w-xl mx-auto">
                Join thousands of students who are already preparing smarter with PaperVault. It's free to start.
              </p>
              <Link
                to={isAuthenticated ? '/vault' : '/signup'}
                className="inline-flex items-center gap-2 px-8 py-4 text-base font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 rounded-2xl shadow-2xl shadow-primary-500/30 hover:shadow-primary-500/50 transition-all duration-300 hover:-translate-y-0.5"
              >
                Get Started for Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <p className="text-sm text-slate-400 mt-4">
                <em>"Prepare with Clarity. Perform with Confidence."</em>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
