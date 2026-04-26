// Reusable state components: loading spinner, error, empty state

export function LoadingSpinner({ size = 'md', text, fullScreen = false }) {
  const sz = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' }[size];

  const inner = (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className={`${sz} relative`}>
        <div className={`${sz} rounded-full border-2 border-primary-500/20 border-t-primary-400 animate-spin`} />
      </div>
      {text && <p className="text-slate-400 text-sm">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        {inner}
      </div>
    );
  }
  return <div className="flex items-center justify-center py-16">{inner}</div>;
}

export function ErrorState({ title = 'Gagal memuat data', message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center">
        <span className="text-2xl">⚠️</span>
      </div>
      <div className="text-center">
        <p className="text-slate-300 font-semibold">{title}</p>
        {message && <p className="text-slate-500 text-sm mt-1">{message}</p>}
      </div>
      {onRetry && (
        <button onClick={onRetry} className="btn-ghost text-sm">
          Coba Lagi
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = '📭', title = 'Tidak ada data', message }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <span className="text-4xl">{icon}</span>
      <p className="text-slate-300 font-semibold">{title}</p>
      {message && <p className="text-slate-500 text-sm">{message}</p>}
    </div>
  );
}
