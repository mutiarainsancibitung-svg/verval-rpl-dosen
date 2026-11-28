import { useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { buildParticipantDetailPath } from '../constants/routes';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { Spinner } from '../components/ui/Spinner';
import { ParticipantList } from '../components/features/ParticipantList';

export function ReviewerListPage({ data: propData }) {
  const outletData = useOutletContext();
  const data = propData || outletData;
  const { profile, logout } = useAuth();
  const navigate = useNavigate();

  const {
    students,
    counts,
    isLoading,
    isRefreshing,
    error,
    reloadInitial,
    refreshStudents,
  } = data;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const debouncedSearch = useDebounce(search, 180);

  const filteredStudents = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return students.filter((student) => {
      if (statusFilter === 'done' && !student.complete) return false;
      if (statusFilter === 'pending' && student.complete) return false;
      if (q) {
        const matchName = String(student.name || '').toLowerCase().includes(q);
        const matchAccount = String(student.account || '').toLowerCase().includes(q);
        return matchName || matchAccount;
      }
      return true;
    });
  }, [students, debouncedSearch, statusFilter]);

  const hasActiveFilter = Boolean(debouncedSearch.trim()) || statusFilter !== 'all';

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
      className="min-h-screen bg-[#f4f7fb]"
    >
      <PageHeader
        title="Ruang Penilaian"
        subtitle="Sistem Penilaian RPL · PPG UIN Jakarta"
        userLabel={profile?.name || profile?.account || 'Pengguna'}
        roleLabel="Tim Penilai"
        onLogout={logout}
      />

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-[34px] pt-6 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="text-[#397bd5] uppercase tracking-[0.13em] text-[10px] font-extrabold">
              Ruang Kerja Penilai
            </div>
            <h1 className="font-display text-[22px] sm:text-2xl font-extrabold text-[#173b68] mt-1 mb-1.5">
              Selamat bertugas, {profile?.name || 'Penilai'}
            </h1>
            <p className="text-[#7b8ba0] text-xs">
              Berikut daftar peserta yang menjadi tanggung jawab Anda. Pilih nama peserta untuk mulai menilai.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshStudents}
            disabled={isRefreshing || isLoading}
            className="self-start sm:self-auto border border-[#dce6f1] bg-white rounded-[10px] px-3.5 py-2.5 text-[#52677e] text-[11px] font-extrabold hover:border-[#9dbce7] hover:text-[#397bd5] transition-colors inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Perbarui Data</span>
          </button>
        </div>

        {isLoading ? (
          <div className="bg-white border border-[#e7edf4] rounded-[18px] p-8 rpl-shadow">
            <Spinner label="Menyiapkan ruang kerja..." />
          </div>
        ) : error ? (
          <div className="bg-white border border-[#e7edf4] rounded-[18px] p-8 text-center rpl-shadow space-y-3">
            <p className="text-sm font-semibold text-[#e45c67]">{error}</p>
            <button
              type="button"
              onClick={reloadInitial}
              className="border border-[#dce6f1] bg-white rounded-[10px] px-4 py-2 text-xs font-extrabold text-[#173b68] hover:border-[#9dbce7]"
            >
              Coba Muat Ulang
            </button>
          </div>
        ) : (
          <>
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-[18px]">
              <StatCard
                title="Jumlah Peserta"
                value={counts.total}
                symbol="▣"
                accent="blue"
                subtitle="Peserta pada plotting Anda"
                delay={0}
              />
              <StatCard
                title="Sudah Dinilai"
                value={counts.completed}
                symbol="✓"
                accent="teal"
                subtitle="Seluruh 15 indikator terisi"
                delay={0.04}
              />
              <StatCard
                title="Belum Dinilai"
                value={counts.pending}
                symbol="◷"
                accent="yellow"
                subtitle="Masih ada indikator kosong"
                delay={0.08}
              />
              <StatCard
                title="Progres"
                value={`${counts.progress}%`}
                symbol="↗"
                accent="coral"
                subtitle={`${counts.completed} dari ${counts.total} peserta`}
                delay={0.12}
              />
            </section>

            <section className="bg-white border border-[#e7edf4] rounded-[18px] rpl-shadow overflow-hidden">
              <div className="flex justify-between items-center px-5 py-[18px] border-b border-[#edf1f6] gap-3">
                <div>
                  <div className="font-display text-[13px] font-extrabold text-[#173b68]">
                    Data Peserta
                  </div>
                  <div className="text-[10px] text-[#7b8ba0] mt-1">
                    Klik nama peserta untuk membuka dokumen dan instrumen penilaian
                  </div>
                </div>
                <span className="bg-[#eaf2ff] text-[#397bd5] text-[9px] font-extrabold rounded-full px-2.5 py-1.5 whitespace-nowrap">
                  {counts.total} peserta
                </span>
              </div>

              <div className="px-[18px] py-3.5 flex flex-wrap sm:flex-nowrap gap-2.5 border-b border-[#edf1f6]">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama atau nomor akun..."
                  className="flex-1 min-w-[200px] h-11 border border-[#e3eaf2] rounded-[10px] px-3 text-[13px] bg-[#fbfcfe] outline-none focus:border-[#9dbce7] focus:ring-3 focus:ring-[#397bd5]/10"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full sm:w-[180px] h-11 border border-[#e3eaf2] rounded-[10px] px-2.5 text-[13px] text-[#53677e] bg-white outline-none focus:border-[#9dbce7]"
                >
                  <option value="all">Semua status</option>
                  <option value="pending">Belum dinilai</option>
                  <option value="done">Sudah dinilai</option>
                </select>
              </div>

              <ParticipantList
                students={filteredStudents}
                hasActiveFilter={hasActiveFilter}
                onSelectStudent={(student) =>
                  navigate(buildParticipantDetailPath(student.rowNumber))
                }
              />
            </section>
          </>
        )}
      </main>
    </motion.div>
  );
}
