import { countFilledCategoryScores } from '../../utils/format';

const ICON_COLOR_STYLES = [
  { bg: '#eaf2ff', color: '#397bd5' },
  { bg: '#e7f8f5', color: '#179b8d' },
  { bg: '#fff2e6', color: '#d77b36' },
  { bg: '#f4edff', color: '#a27acb' },
  { bg: '#fff0ed', color: '#d66d60' },
];

export function CategoryTabs({
  categories,
  activeCategoryId,
  onSelectCategory,
  scoresByCategory,
  draftsByCategory,
}) {
  return (
    <div className="bg-white border border-[#e7edf4] rounded-[18px] p-[17px_18px] rpl-shadow">
      <div className="font-display text-xs font-extrabold text-[#173b68] mb-3">
        Pilih Kategori Dokumen RPL
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {categories.map((cat, idx) => {
          const Icon = cat.Icon;
          const isActive = cat.id === activeCategoryId;
          const filledCount = countFilledCategoryScores(scoresByCategory?.[cat.id]);
          const isDone = filledCount === 3;
          const hasDraft = Boolean(draftsByCategory?.[cat.id]);
          const iconTheme = ICON_COLOR_STYLES[idx % ICON_COLOR_STYLES.length];

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`relative min-w-0 rounded-xl px-2.5 py-3 text-left transition-all border ${
                isActive
                  ? 'border-[#8db5e9] bg-[#edf5ff] shadow-[inset_0_0_0_1px_#d6e6fa]'
                  : 'border-[#e7edf4] bg-[#fbfcfe] hover:border-[#b7d0f1] hover:bg-[#f4f8ff]'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 mb-2">
                <span
                  className="w-7 h-7 rounded-[9px] grid place-items-center shrink-0"
                  style={{ background: iconTheme.bg, color: iconTheme.color }}
                >
                  {Icon ? <Icon className="h-4 w-4" /> : '✦'}
                </span>

                {hasDraft && (
                  <span className="px-1.5 py-0.5 rounded-md text-[9px] font-extrabold bg-[#ff826f] text-white">
                    Draft
                  </span>
                )}
              </div>

              <span className="block text-xs font-extrabold text-[#173b68] leading-snug min-h-[32px]">
                {cat.label}
              </span>

              <span
                className={`block text-[10px] mt-1.5 ${
                  isDone ? 'text-[#1caa78] font-extrabold' : 'text-[#7b8ba0]'
                }`}
              >
                {isDone ? '✓ 3 indikator selesai' : `${filledCount}/3 indikator dinilai`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
