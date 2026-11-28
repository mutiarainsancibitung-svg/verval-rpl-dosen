export function AdminReviewerProgress({ reviewers = [] }) {
  return (
    <section className="bg-white border border-[#e7edf4] rounded-[18px] rpl-shadow overflow-hidden">
      <div className="flex justify-between items-center px-5 py-[18px] border-b border-[#edf1f6] gap-3">
        <div>
          <div className="font-display text-[13px] font-extrabold text-[#173b68]">
            Progres Setiap Penilai
          </div>
          <div className="text-[10px] text-[#7b8ba0] mt-1">
            Jumlah mahasiswa berdasarkan plotting kolom J
          </div>
        </div>
        <span className="bg-[#eaf2ff] text-[#397bd5] text-[9px] font-extrabold rounded-full px-2.5 py-1.5 whitespace-nowrap">
          {reviewers.length} penilai
        </span>
      </div>

      <div className="px-[18px] pt-2 pb-3.5">
        {reviewers.length === 0 ? (
          <div className="py-7 px-4 text-center text-[#7b8ba0] text-xs leading-relaxed">
            Belum ada data tim penilai pada sheet Tim Penilai.
          </div>
        ) : (
          reviewers.map((rev, idx) => {
            const pct = rev.percent ?? rev.progress ?? 0;
            return (
              <div
                key={`${rev.id}-${rev.account}-${idx}`}
                className="py-3.5 border-b border-[#eef2f6] last:border-b-0"
              >
                <div className="flex justify-between gap-2.5 items-center">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#173b68] truncate">
                      {rev.name || rev.account}
                    </div>
                    <div className="text-[10px] text-[#7b8ba0] mt-0.5 truncate">
                      ID: {rev.id || '-'} · Akun: {rev.account || '-'}
                    </div>
                  </div>
                  <div className="text-[#397bd5] text-[11px] font-extrabold whitespace-nowrap">
                    {rev.completed}/{rev.total} selesai
                  </div>
                </div>

                <div className="h-[7px] bg-[#edf1f6] rounded-full mt-2.5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      background: 'linear-gradient(90deg, #397bd5, #22b8a7)',
                    }}
                  />
                </div>

                <div className="flex justify-between mt-1.5 text-[#7b8ba0] text-[10px]">
                  <span>{rev.pending} mahasiswa belum selesai</span>
                  <strong className="text-[#24364b]">{pct}%</strong>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
