import { SCORE_LABELS } from '../../constants/scores';
import { countFilledCategoryScores } from '../../utils/format';
import { ScoreOption } from './ScoreOption';

function normalizeIndicator(indicator, idx) {
  const title = indicator?.title || indicator?.name || `Indikator ${idx + 1}`;
  const options = Array.isArray(indicator?.options)
    ? indicator.options
    : [
        { score: 90, label: indicator?.score90 || SCORE_LABELS[90] },
        { score: 80, label: indicator?.score80 || SCORE_LABELS[80] },
        { score: 70, label: indicator?.score70 || SCORE_LABELS[70] },
      ];
  return { index: indicator?.index ?? idx, title, options };
}

export function RubricCard({
  category,
  indicators = [],
  values,
  savedValues,
  isEditing,
  isLocked,
  isMutating,
  onSelectScore,
  onSave,
  onStartEdit,
  onCancelEdit,
  onRequestReset,
}) {
  const normalizedIndicators = indicators.map(normalizeIndicator);
  const savedCount = countFilledCategoryScores(savedValues);

  const allFilled =
    Array.isArray(values) &&
    values.length === 3 &&
    values.every((v) => v === 70 || v === 80 || v === 90);

  const hasSavedAny =
    Array.isArray(savedValues) &&
    savedValues.some((v) => v === 70 || v === 80 || v === 90);

  const canInteract = !isLocked || isEditing;

  return (
    <section className="bg-white border border-[#e7edf4] rounded-[18px] rpl-shadow overflow-hidden">
      <div className="px-[17px] py-[15px] border-b border-[#edf1f6]">
        <h3 className="m-0 text-[#173b68] font-display text-[17px] font-extrabold">
          Instrumen Penilaian
        </h3>
        <p className="mt-1 mb-0 text-[#7b8ba0] text-xs leading-relaxed">
          Pilih nilai untuk ketiga indikator pada kategori ini, lalu simpan sekaligus. Nilai yang sudah tersimpan dapat diubah melalui tombol Edit Penilaian Kategori.
        </p>
      </div>

      {normalizedIndicators.length === 0 ? (
        <div className="py-8 px-4 text-center text-[#7b8ba0] text-xs">
          Data indikator belum tersedia. Periksa sheet Indikator.
        </div>
      ) : (
        <div className="p-3.5 grid gap-3.5">
          {normalizedIndicators.map((indicator, idx) => {
            const storedScore =
              savedValues?.[idx] === undefined ? null : savedValues[idx];
            const draftScore = values?.[idx];
            const scoreLabel =
              draftScore !== null && draftScore !== undefined
                ? canInteract
                  ? `Pilihan: ${draftScore}`
                  : `Nilai: ${draftScore}`
                : 'Belum dinilai';

            return (
              <article
                key={indicator.index ?? idx}
                className="border-2 border-[#e8eef5] rounded-xl p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-3.5">
                  <span className="w-8 h-8 flex-none grid place-items-center rounded-[10px] bg-[#edf4ff] text-[#397bd5] text-sm font-extrabold">
                    {idx + 1}
                  </span>
                  <div className="flex-1 text-[#173b68] text-base font-extrabold leading-relaxed pt-0.5">
                    {indicator.title}
                  </div>
                  <span className="text-[#1caa78] text-[13px] font-extrabold whitespace-nowrap pt-1.5">
                    {scoreLabel}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {indicator.options.map((opt) => (
                    <ScoreOption
                      key={opt.score}
                      score={opt.score}
                      label={opt.label}
                      selected={draftScore === opt.score}
                      disabled={!canInteract || isMutating}
                      onSelect={() => onSelectScore(idx, opt.score)}
                    />
                  ))}
                </div>

                {!canInteract && storedScore !== null && (
                  <div className="text-[#1caa78] text-xs font-bold pt-2.5">
                    ✓ Nilai {storedScore} telah tersimpan.
                  </div>
                )}
              </article>
            );
          })}

          <div className="flex flex-wrap justify-end items-center gap-2 pt-1 pb-2">
            {hasSavedAny && (
              <button
                type="button"
                disabled={isMutating}
                onClick={onRequestReset}
                className="border border-[#f2c7cb] rounded-[9px] px-[18px] py-[13px] text-[13px] font-extrabold text-[#b83d4b] bg-[#fff5f5] hover:bg-[#ffe9eb] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reset Nilai Kategori
              </button>
            )}

            {isLocked && isEditing && (
              <button
                type="button"
                disabled={isMutating}
                onClick={onCancelEdit}
                className="border border-[#dce6f1] rounded-[9px] px-[18px] py-[13px] text-[13px] font-extrabold text-[#52677e] bg-white hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                Batal
              </button>
            )}

            {canInteract ? (
              <button
                type="button"
                disabled={!allFilled || isMutating}
                onClick={onSave}
                className="border-0 rounded-[9px] px-[22px] py-[13px] text-[13px] font-extrabold text-white transition-all hover:brightness-95 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: 'linear-gradient(100deg, #397bd5, #22b8a7)',
                }}
              >
                {isMutating ? 'Menyimpan Kategori...' : 'Simpan Penilaian Kategori'}
              </button>
            ) : (
              <button
                type="button"
                disabled={isMutating}
                onClick={onStartEdit}
                className="border-0 rounded-[9px] px-[22px] py-[13px] text-[13px] font-extrabold text-[#397bd5] bg-[#eaf2ff] hover:bg-[#dceaff] transition-colors disabled:opacity-50"
              >
                Edit Penilaian Kategori
              </button>
            )}
          </div>
        </div>
      )}

      <div className="px-[17px] pb-3.5 text-[#7b8ba0] text-xs leading-relaxed">
        Kategori ini: <strong className="text-[#24364b]">{savedCount}/3 indikator telah dinilai.</strong> Ketiga nilai disimpan sekaligus menggunakan satu tombol untuk kategori ini. Tombol reset mengosongkan ketiga nilai kategori.
      </div>
    </section>
  );
}
