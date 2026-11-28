export function Input({
  label,
  id,
  error,
  icon: Icon = null,
  rightElement = null,
  className = '',
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-semibold text-navy mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <input
          id={id}
          className={`w-full rounded-xl border bg-white text-slate-900 placeholder:text-slate-400 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${rightElement ? 'pr-10' : 'pr-3.5'} ${
            error ? 'border-brand-coral' : 'border-slate-200'
          } ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-xs font-medium text-brand-coral">{error}</p>}
    </div>
  );
}
