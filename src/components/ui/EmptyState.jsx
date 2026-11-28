import { FolderOpen } from 'lucide-react';

export function EmptyState({
  icon: Icon = FolderOpen,
  title = 'Data tidak tersedia',
  description = '',
  action = null,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-10 px-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 ${className}`}
    >
      <div className="p-3 rounded-xl bg-white border border-slate-200/80 text-slate-400 mb-3 shadow-sm">
        <Icon className="h-6 w-6" />
      </div>
      <h4 className="text-sm font-bold text-navy">{title}</h4>
      {description && (
        <p className="mt-1 text-xs sm:text-sm text-slate-500 max-w-md">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
