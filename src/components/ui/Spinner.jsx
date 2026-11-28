import { Loader2 } from 'lucide-react';

export function Spinner({ label = 'Memuat data...', className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center py-12 text-center ${className}`}>
      <Loader2 className="h-8 w-8 text-brand-blue animate-spin mb-3" />
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
}
