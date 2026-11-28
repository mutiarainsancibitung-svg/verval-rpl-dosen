import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAdminData } from '../hooks/useAdminData';
import { useDebounce } from '../hooks/useDebounce';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { Spinner } from '../components/ui/Spinner';
import { AdminReviewerProgress } from '../components/features/AdminReviewerProgress';
import { AdminStudentTable } from '../components/features/AdminStudentTable';

function matchesReviewerPlotting(plottingText, reviewer) {
  const plotting = String(plottingText || '').trim().toLowerCase();
  if (!plotting || !reviewer) return false;

  const identities = [reviewer.id, reviewer.name, reviewer.account]
    .map((v) => String(v || '').trim().toLowerCase())
    .filter(Boolean);

  const tokens = plotting
    .split(/[\n,;\|/]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  return identities.some((id) => {
    if (plotting === id) return true;
    if (tokens.some((tok) => tok === id)) return true;
    return id.length >= 3 && plotting.includes(id);
  });
}

export function AdminDashboardPage() {
  const { profile, logout } = useAuth();
  const {
    dashboard,
    isLoading,
    isRefreshing,
    error,
    reloadInitial,
    refreshDashboard,
  } = useAdminData();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [reviewerFilter, setReviewerFilter] = useState('all');
  const [logoError, setLogoError] = useState(false);
  const debouncedSearch = useDebounce(search, 180);

  const reviewerOptions = useMemo(() => {
    const base = [{ value: 'all', label: 'Semua penilai' }];
    const items = (dashboard.reviewers || []).map((rev, idx) => ({
      value: rev.id || rev.account || rev.name || String(idx),
      label: rev.name || rev.account,
    }));
    return [...base, ...items];
  }, [dashboard.reviewers]);

  const selectedReviewer = useMemo(() => {
    if (reviewerFilter === 'all') return null;
    return (dashboard.reviewers || []).find(
      (rev, idx) =>
        (rev.id || rev.account || rev.name || String(idx)) === reviewerFilter
    );
  }, [dashboard.reviewers, reviewerFilter]);

  const filteredStudents = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return (dashboard.students || []).filter((student) => {
      if (statusFilter === 'done' && !student.complete) return false;
      if (statusFilter === 'pending' && student.complete) return false;
      if (selectedReviewer && !matchesReviewerPlotting(student.plotting, selectedReviewer)) {
        return false;
      }
      if (q) {
        const matchName = String(student.name || '').toLowerCase().includes(q);
        const matchAccount = String(student.account || '').toLowerCase().includes(q);
        return matchName || matchAccount;
      }
      return true;
    });
  }, [dashboard.students, debouncedSearch, statusFilter, selectedReviewer]);

  const rawTotals = dashboard.totals || {};
  const totals = {
    students: rawTotals.students ?? rawTotals.totalStudents ?? 0,
    completed: rawTotals.completed ?? rawTotals.completedStudents ?? 0,
    pending: rawTotals.pending ?? rawTotals.pendingStudents ?? 0,
    percent: rawTotals.percent ?? rawTotals.progress ?? 0,
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f4f7fb]">
      {/* Sidebar Admin */}
      <aside className="admin-sidebar-bg text-white w-full md:w-[72px] lg:w-[246px] md:flex-none px-3.5 py-2.5 md:px-2.5 md:py-5 lg:px-[17px] lg:py-[25px] flex md:flex-col justify-between md:justify-start">
        <div className="hidden md:flex items-center justify-center lg:justify-start gap-3 lg:px-2 pb-5 lg:pb-7 border-b border-white/15">
          {!logoError ? (
            <div className="w-[42px] h-[42px] rounded-[13px] bg-white p-1 grid place-items-center shrink-0">
              <img
                src="/logo_uin.png"
                alt="Logo UIN Jakarta"
                onError={() => setLogoError(true)}
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="w-[42px] h-[42px] rounded-[13px] text-[19px] bg-white/15 grid place-items-center shrink-0">
              ✦
            </div>
          )}
          <div className="hidden lg:block">
            <div className="font-display font-extrabold text-xs leading-tight text-white">
              PENILAIAN RPL
            </div>
            <div className="text-[10px] text-white/65 mt-0.5">PPG UIN Jakarta</div>
          </div>
        </div>

        <div className="hidden lg:block text-white/50 text-[9px] tracking-[0.16em] font-extrabold uppercase mt-6 mb-3 mx-2.5">
          Menu Utama
        </div>

        <nav className="flex md:grid gap-1.5 w-full md:w-auto justify-center md:justify-stretch md:mt-4 lg:mt-0">
          <button
            type="button"
            className="border-0 text-left rounded-[11px] px-3 py-2.5 md:py-3 text-white bg-white/15 text-xs font-semibold flex items-center justify-center lg:justify-start gap-2.5"
          >
            <span className="w-5 text-center text-[15px]">▦</span>
            <span className="inline md:hidden lg:inline">Dashboard Admin</span>
          </button>
        </nav>

        <div className="hidden lg:block mt-auto pt-4 px-2 border-t border-white/15">
          <div className="text-[10px] text-white/55 leading-relaxed">
            Sistem penilaian Rekognisi Pembelajaran Lampau untuk mendukung proses evaluasi yang terukur, transparan, dan terdokumentasi.
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">
        <PageHeader
          title="Dashboard Pengelola"
          subtitle="Sistem Penilaian RPL · PPG UIN Jakarta"
          userLabel={profile?.name || profile?.account || 'Administrator'}
          roleLabel="Administrator / Pengelola"
          onLogout={logout}
        />

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="px-4 sm:px-6 lg:px-[34px] pt-6 pb-10 max-w-[1680px] mx-auto"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="text-[#397bd5] uppercase tracking-[0.13em] text-[10px] font-extrabold">
                Panel Pengelola
              </div>
              <h1 className="font-display text-[22px] sm:text-2xl font-extrabold text-[#173b68] mt-1 mb-1.5">
                Monitoring Penilaian RPL
              </h1>
              <p className="text-[#7b8ba0] text-xs">
                Pantau penyelesaian penilaian mahasiswa dan aktivitas setiap penilai secara keseluruhan.
              </p>
            </div>

            <button
              type="button"
              onClick={refreshDashboard}
              disabled={isRefreshing || isLoading}
              className="self-start sm:self-auto border border-[#dce6f1] bg-white rounded-[10px] px-3.5 py-2.5 text-[#52677e] text-[11px] font-extrabold hover:border-[#9dbce7] hover:text-[#397bd5] transition-colors inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Perbarui Dashboard</span>
            </button>
          </div>

          {isLoading ? (
            <div className="bg-white border border-[#e7edf4] rounded-[18px] p-8 rpl-shadow">
              <Spinner label="Memuat dashboard administrator..." />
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
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-[18px]">
                <StatCard
                  title="Total Mahasiswa"
                  value={totals.students}
                  symbol="▣"
                  accent="blue"
                  subtitle="Data pada sheet Nilai RPL"
                  delay={0}
                />
                <StatCard
                  title="Sudah Dinilai"
                  value={totals.completed}
                  symbol="✓"
                  accent="teal"
                  subtitle="Seluruh 15 indikator terisi"
                  delay={0.04}
                />
                <StatCard
                  title="Belum Selesai"
                  value={totals.pending}
                  symbol="◷"
                  accent="yellow"
                  subtitle="Masih ada indikator kosong"
                  delay={0.08}
                />
                <StatCard
                  title="Progres Keseluruhan"
                  value={`${totals.percent}%`}
                  symbol="↗"
                  accent="coral"
                  subtitle={`${totals.completed} dari ${totals.students} mahasiswa`}
                  delay={0.12}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-[17px] items-start">
                <div className="lg:col-span-5">
                  <AdminReviewerProgress reviewers={dashboard.reviewers} />
                </div>
                <div className="lg:col-span-7">
                  <AdminStudentTable
                    students={filteredStudents}
                    reviewerOptions={reviewerOptions}
                    reviewerValue={reviewerFilter}
                    onReviewerChange={setReviewerFilter}
                    statusValue={statusFilter}
                    onStatusChange={setStatusFilter}
                    searchValue={search}
                    onSearchChange={setSearch}
                  />
                </div>
              </div>
            </>
          )}
        </motion.div>
      </main>
    </div>
  );
}
