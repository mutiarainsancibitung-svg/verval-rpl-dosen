import { CheckCircle2, Clock } from 'lucide-react';

export function StatusBadge({ complete, label }) {
  if (complete) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-teal/15 text-teal-800 border border-brand-teal/30">
        <CheckCircle2 className="h-3.5 w-3.5 text-brand-teal" />
        <span>{label || 'Selesai'}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-coral/15 text-rose-800 border border-brand-coral/30">
      <Clock className="h-3.5 w-3.5 text-brand-coral" />
      <span>{label || 'Belum selesai'}</span>
    </span>
  );
}
