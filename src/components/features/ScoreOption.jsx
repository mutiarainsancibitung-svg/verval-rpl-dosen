import { SCORE_LABELS } from '../../constants/scores';

export function ScoreOption({
  score,
  label,
  selected,
  disabled,
  onSelect,
}) {
  const caption = SCORE_LABELS[score] || '';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      aria-pressed={selected}
      className={`w-full grid grid-cols-[64px_minmax(0,1fr)] gap-3.5 items-center text-left px-4 py-3.5 rounded-[10px] border-2 transition-all ${
        selected
          ? 'border-[#67bda9] bg-[#effaf6] shadow-[inset_0_0_0_1px_#bce7d9]'
          : 'border-[#e5ebf2] bg-[#fbfcfe] hover:border-[#a8c5eb] hover:bg-[#f3f8ff]'
      } ${disabled ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span
        className={`font-display text-[28px] font-extrabold text-center leading-none ${
          selected ? 'text-[#168b68]' : 'text-[#173b68]'
        }`}
      >
        {score}
      </span>

      <span className="min-w-0">
        {caption && (
          <span className="block text-[11px] text-[#5b6f86] font-extrabold uppercase tracking-[0.05em] mb-1">
            {caption}
          </span>
        )}
        <span
          className={`block text-[16px] leading-[1.6] font-bold break-words ${
            selected ? 'text-[#1239a8]' : 'text-[#1d4ed8]'
          }`}
        >
          {label || 'Redaksi indikator belum diisi.'}
        </span>
      </span>
    </button>
  );
}
