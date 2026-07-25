export default function ProgressBar({ percent, size = 'md' }) {
  const height = size === 'sm' ? 'h-1.5' : 'h-2.5';
  return (
    <div className={`w-full rounded-full bg-slate-200 ${height}`}>
      <div
        className={`rounded-full bg-brand-600 transition-all duration-500 ${height}`}
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </div>
  );
}
