import { TOTAL_INDICATORS } from '../../constants/scores';

export function AdminStudentTable({
  students = [],
  reviewerOptions = [],
  reviewerValue = 'all',
  onReviewerChange,
  statusValue = 'all',
  onStatusChange,
  searchValue = '',
  onSearchChange,
}) {
  return (
    <section className="bg-white border border-[#e7edf4] rounded-[18px] rpl-shadow overflow-hidden">
      <div className="flex justify-between items-center px-5 py-[18px] border-b border-[#edf1f6] gap-3">
        <div>
          <div className="font-display text-[13px] font-extrabold text-[#173b68]">
            Status Penilaian Mahasiswa
          </div>
          <div className="text-[10px] text-[#7b8ba0] mt-1">
            Rincian mahasiswa yang sudah dan belum selesai dinilai
          </div>
        </div>
      </div>

      <div className="px-4 py-3.5 flex flex-wrap sm:flex-nowrap gap-2 border-b border-[#edf1f6]">
        <select
          value={reviewerValue}
          onChange={(e) => onReviewerChange?.(e.target.value)}
          className="w-full sm:w-[155px] border border-[#e3eaf2] rounded-[9px] px-2.5 h-[37px] text-[#53677e] bg-white text-[11px] outline-none focus:border-[#9dbce7]"
        >
          {reviewerOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={statusValue}
          onChange={(e) => onStatusChange?.(e.target.value)}
          className="w-full sm:w-[140px] border border-[#e3eaf2] rounded-[9px] px-2.5 h-[37px] text-[#53677e] bg-white text-[11px] outline-none focus:border-[#9dbce7]"
        >
          <option value="all">Semua status</option>
          <option value="done">Sudah dinilai</option>
          <option value="pending">Belum selesai</option>
        </select>

        <input
          value={searchValue}
          onChange={(e) => onSearchChange?.(e.target.value)}
          placeholder="Cari nama / nomor akun..."
          className="min-w-0 flex-1 border border-[#e3eaf2] rounded-[9px] px-3 h-[37px] text-[11px] outline-none focus:border-[#9dbce7]"
        />
      </div>

      <div className="overflow-auto max-h-[570px]">
        <table className="w-full border-collapse min-w-[510px]">
          <thead>
            <tr>
              <th className="text-left text-[#8a99aa] text-[9px] uppercase tracking-[0.08em] px-3.5 py-3 bg-[#fbfcfe] sticky top-0 z-10 font-bold">
                Mahasiswa
              </th>
              <th className="text-left text-[#8a99aa] text-[9px] uppercase tracking-[0.08em] px-3.5 py-3 bg-[#fbfcfe] sticky top-0 z-10 font-bold">
                Penilai / Plotting
              </th>
              <th className="text-left text-[#8a99aa] text-[9px] uppercase tracking-[0.08em] px-3.5 py-3 bg-[#fbfcfe] sticky top-0 z-10 font-bold">
                Progres
              </th>
              <th className="text-left text-[#8a99aa] text-[9px] uppercase tracking-[0.08em] px-3.5 py-3 bg-[#fbfcfe] sticky top-0 z-10 font-bold">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-7 px-4 text-center text-[#7b8ba0] text-xs border-t border-[#f0f3f7]">
                  Tidak ada mahasiswa yang sesuai dengan filter.
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr
                  key={`${student.rowNumber}-${student.account}`}
                  className="hover:bg-slate-50/60 transition-colors"
                >
                  <td className="px-3.5 py-3 border-t border-[#f0f3f7] align-middle">
                    <div className="text-[#173b68] text-[11px] font-extrabold">
                      {student.name}
                    </div>
                    <div className="text-[#7b8ba0] text-[9px] mt-0.5">
                      Akun: {student.account || '-'}
                    </div>
                  </td>
                  <td className="px-3.5 py-3 border-t border-[#f0f3f7] text-[#50647a] text-[10px] align-middle">
                    {student.plotting || 'Belum diplotting'}
                  </td>
                  <td className="px-3.5 py-3 border-t border-[#f0f3f7] align-middle min-w-[90px]">
                    <div className="h-[5px] rounded-full bg-[#edf1f6] overflow-hidden mb-1">
                      <div
                        className="h-full"
                        style={{
                          width: `${student.progress}%`,
                          background: 'linear-gradient(90deg, #397bd5, #22b8a7)',
                        }}
                      />
                    </div>
                    <small className="text-[#7b8ba0] text-[9px]">
                      {student.completedIndicators}/{student.totalIndicators || TOTAL_INDICATORS} · {student.progress}%
                    </small>
                  </td>
                  <td className="px-3.5 py-3 border-t border-[#f0f3f7] align-middle">
                    <span
                      className={`inline-block text-[9px] font-extrabold rounded-full px-2.5 py-1 whitespace-nowrap ${
                        student.complete
                          ? 'text-[#13875f] bg-[#e7f8f1]'
                          : 'text-[#bd7d17] bg-[#fff5df]'
                      }`}
                    >
                      {student.complete ? 'Selesai' : 'Belum selesai'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-3 text-[#7b8ba0] text-[10px] border-t border-[#edf1f6]">
        Status <strong className="text-[#24364b]">Selesai</strong> diberikan apabila seluruh 15 indikator pada lima kategori telah memiliki nilai 70, 80, atau 90.
      </div>
    </section>
  );
}
