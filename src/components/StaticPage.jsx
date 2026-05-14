export default function StaticPage({ title, children }) {
  return (
    <div className="min-h-[100dvh] bg-slate-50 py-12 sm:py-20 animate-fade-in">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-800 mb-8 animate-slide-up text-center">{title}</h1>
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-slate-200/60 p-8 sm:p-12 shadow-xl shadow-slate-200/50 prose prose-slate prose-lg max-w-none animate-slide-up" style={{ animationDelay: '0.1s' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
