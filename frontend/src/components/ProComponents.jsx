export function DashboardLayout({ children, title, subtitle, actions }) {
  return (
    <div className="min-h-screen bg-[#f3f5fb]">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 right-1/4 w-96 h-96 bg-blue-300/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 left-1/4 w-80 h-80 bg-indigo-300/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Page Header */}
      <div className="relative z-20 bg-gradient-to-r from-[#4f73df] via-[#5f6de2] to-[#785ad7] border-b border-indigo-300/40 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start justify-between gap-4">
            <div className="animate-fade-in">
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">
                {title}
              </h1>
              {subtitle && <p className="text-indigo-100 text-lg">{subtitle}</p>}
            </div>
            {actions && <div className="flex gap-3">{actions}</div>}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {children}
      </main>
    </div>
  );
}

export function ProCard({ children, className = '', glow = false }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:border-indigo-300 hover:shadow-lg transform hover:-translate-y-0.5 ${
        glow ? 'shadow-md shadow-indigo-100 border-indigo-200' : 'shadow-sm'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function StatCard({ label, value, icon, trend, color = 'blue', className = '', ...props }) {
  const colorStyles = {
    blue: 'border-t-4 border-t-blue-500 text-blue-600',
    green: 'border-t-4 border-t-emerald-500 text-emerald-600',
    purple: 'border-t-4 border-t-indigo-500 text-indigo-600',
    orange: 'border-t-4 border-t-amber-500 text-amber-600',
  };

  return (
    <ProCard className={`${colorStyles[color]} ${className}`} glow {...props}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-500 text-sm font-semibold uppercase tracking-wide">{label}</p>
          <p className="text-4xl md:text-5xl font-black text-slate-800 mt-3">{value}</p>
          {trend && (
            <p className={`text-sm mt-3 font-bold flex items-center gap-1 ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
              {trend > 0 ? '📈 +' : '📉 '}{Math.abs(trend)}% this month
            </p>
          )}
        </div>
        <span className="text-4xl opacity-80">{icon}</span>
      </div>
    </ProCard>
  );
}

export function ProButton({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const baseStyles =
    'font-bold rounded-xl transition duration-300 active:scale-95 flex items-center gap-2 justify-center shadow-sm';

  const variants = {
    primary: 'bg-gradient-to-r from-[#5577e5] to-[#6a5fdb] text-white hover:brightness-105',
    secondary: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50',
    danger: 'bg-red-500 text-white hover:bg-red-600',
    success: 'bg-emerald-500 text-white hover:bg-emerald-600',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  return (
    <button className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function ProgressBar({ value, max = 100, color = 'blue', label = null, className = '' }) {
  const percentage = Math.max(0, Math.min(100, (value / max) * 100));
  const colorStyles = {
    blue: 'bg-gradient-to-r from-blue-500 to-indigo-500',
    green: 'bg-gradient-to-r from-emerald-500 to-green-500',
    orange: 'bg-gradient-to-r from-amber-400 to-orange-500',
    red: 'bg-gradient-to-r from-rose-500 to-red-600',
    purple: 'bg-gradient-to-r from-indigo-500 to-purple-500',
  };

  return (
    <div className={className}>
      {label && <p className="text-sm text-slate-500 mb-2 font-semibold">{label}</p>}
      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200 shadow-inner">
        <div
          className={`h-full ${colorStyles[color]} transition-all duration-700 ease-out shadow-lg`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="text-xs text-slate-500 mt-2 font-medium">{value} / {max}</p>
    </div>
  );
}

export function Badge({ label, children, variant = 'default', size = 'md' }) {
  const variants = {
    default: 'bg-slate-100 text-slate-700 border border-slate-200',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200',
    error: 'bg-red-50 text-red-700 border border-red-200',
    danger: 'bg-red-50 text-red-700 border border-red-200',
    info: 'bg-blue-50 text-blue-700 border border-blue-200',
  };

  const sizes = {
    sm: 'px-2.5 py-1 text-xs font-semibold',
    md: 'px-4 py-1.5 text-sm font-semibold',
    lg: 'px-5 py-2 text-base font-bold',
  };

  return (
    <span className={`inline-block rounded-full ${variants[variant] || variants.default} ${sizes[size]}`}>
      {label || children}
    </span>
  );
}
