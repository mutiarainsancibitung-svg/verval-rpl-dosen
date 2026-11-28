import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_DEFINITIONS, DEFAULT_CATEGORY_ID } from '../constants/categories';
import { TOTAL_INDICATORS } from '../constants/scores';
import { isCategoryComplete } from '../utils/format';
import { PageHeader } from '../components/ui/PageHeader';
import { Spinner } from '../components/ui/Spinner';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { CategoryTabs } from '../components/features/CategoryTabs';
import { DocumentViewer } from '../components/features/DocumentViewer';
import { RubricCard } from '../components/features/RubricCard';

function scoresEqual(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}

export function ReviewerDetailPage({ data: propData }) {
  const outletData = useOutletContext();
  const data = propData || outletData || {};
  const { rowNumber } = useParams();
  const navigate = useNavigate();
  const { profile, logout } = useAuth();

  const categories =
    Array.isArray(data.categories) && data.categories.length > 0
      ? data.categories
      : CATEGORY_DEFINITIONS;
  const indicators = Array.isArray(data.indicators) ? data.indicators : [];
  const students = Array.isArray(data.students) ? data.students : [];
  const {
    isLoading = false,
    isMutating = false,
    error: dataError = '',
    reloadInitial,
    saveCategoryScores,
    resetCategoryScores,
  } = data;

  const targetRow = Number(rowNumber);
  const isValidTargetRow = Number.isInteger(targetRow) && targetRow > 0;
  const student = useMemo(
    () => (isValidTargetRow ? students.find((s) => Number(s.rowNumber) === targetRow) || null : null),
    [students, targetRow, isValidTargetRow]
  );

  // Jika peserta belum ada di memori (mis. halaman dibuka langsung / data lama),
  // muat ulang data satu kali secara otomatis sebelum menyatakan "tidak ditemukan".
  const [autoReloadedRow, setAutoReloadedRow] = useState(null);
  const autoReloaded = autoReloadedRow === targetRow;
  useEffect(() => {
    if (student) {
      if (autoReloadedRow === targetRow) {
        setAutoReloadedRow(null);
      }
      return;
    }
    if (
      isValidTargetRow &&
      !isLoading &&
      !autoReloaded &&
      typeof reloadInitial === 'function'
    ) {
      setAutoReloadedRow(targetRow);
      reloadInitial();
    }
  }, [student, isValidTargetRow, targetRow, isLoading, autoReloaded, autoReloadedRow, reloadInitial]);

  const [activeCategoryId, setActiveCategoryId] = useState(DEFAULT_CATEGORY_ID);
  const [drafts, setDrafts] = useState({});
  const [editingCategories, setEditingCategories] = useState({});
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);

  useEffect(() => {
    setActiveCategoryId(DEFAULT_CATEGORY_ID);
    setDrafts({});
    setEditingCategories({});
    setResetDialogOpen(false);
    setLeaveDialogOpen(false);
    window.scrollTo(0, 0);
  }, [targetRow]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === activeCategoryId) || categories[0],
    [categories, activeCategoryId]
  );

  const unsavedMap = useMemo(() => {
    if (!student) return {};
    const map = {};
    for (const cat of categories) {
      const draft = drafts[cat.id];
      const saved = student.scores?.[cat.id] || [null, null, null];
      if (draft && !scoresEqual(draft, saved)) {
        map[cat.id] = true;
      }
    }
    return map;
  }, [categories, drafts, student]);

  const hasAnyUnsavedDraft = Object.keys(unsavedMap).length > 0;

  const shouldWaitAutoReload =
    isValidTargetRow &&
    !student &&
    !autoReloaded &&
    typeof reloadInitial === 'function';

  if (isLoading || shouldWaitAutoReload) {
    return (
      <div className="min-h-screen bg-[#f4f7fb]">
        <PageHeader
          title="Ruang Penilaian"
          subtitle="Sistem Penilaian RPL · PPG UIN Jakarta"
          userLabel={profile?.name || profile?.account || 'Pengguna'}
          roleLabel="Tim Penilai"
          onLogout={logout}
        />
        <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-[34px] py-6">
          <div className="bg-white border border-[#e7edf4] rounded-[18px] p-8 rpl-shadow">
            <Spinner label="Memuat detail peserta..." />
          </div>
        </main>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen bg-[#f4f7fb]">
        <PageHeader
          title="Ruang Penilaian"
          subtitle="Sistem Penilaian RPL · PPG UIN Jakarta"
          userLabel={profile?.name || profile?.account || 'Pengguna'}
          roleLabel="Tim Penilai"
          onLogout={logout}
        />
        <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-[34px] py-8">
          <div className="bg-white border border-[#e7edf4] rounded-[18px] p-8 text-center rpl-shadow space-y-4">
            <h2 className="font-display text-lg font-extrabold text-[#173b68]">
              Peserta tidak ditemukan
            </h2>
            <p className="text-xs text-[#7b8ba0]">
              Peserta mungkin tidak masuk dalam plotting Anda atau posisi baris Sheet berubah.
            </p>
            {dataError && (
              <p className="text-xs font-semibold text-[#e45c67]">{dataError}</p>
            )}
            <div className="flex flex-wrap justify-center gap-2">
              {isValidTargetRow && typeof reloadInitial === 'function' && (
                <button
                  type="button"
                  onClick={() => {
                    setAutoReloadedRow(targetRow);
                    reloadInitial();
                  }}
                  className="border border-[#dce6f1] bg-white rounded-[10px] px-4 py-2.5 text-[13px] font-extrabold text-[#173b68] hover:border-[#9dbce7]"
                >
                  Muat Ulang Data
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/')}
                className="border border-[#9dbce7] bg-white rounded-[10px] px-4 py-2.5 text-[13px] font-extrabold text-[#173b68] hover:bg-[#f4f8ff]"
              >
                ← Kembali ke Daftar Peserta
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const savedValues = student.scores?.[activeCategory.id] || [null, null, null];
  const currentValues = drafts[activeCategory.id] || savedValues;
  const isLocked = isCategoryComplete(savedValues);
  const isEditing = Boolean(editingCategories[activeCategory.id]);

  const handleSelectScore = (indicatorIndex, scoreValue) => {
    setDrafts((prev) => {
      const base = prev[activeCategory.id]
        ? [...prev[activeCategory.id]]
        : [...savedValues];
      base[indicatorIndex] = scoreValue;
      return { ...prev, [activeCategory.id]: base };
    });
  };

  const handleSave = async () => {
    await saveCategoryScores({
      rowNumber: student.rowNumber,
      account: student.account || '',
      categoryId: activeCategory.id,
      scores: currentValues,
    });
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[activeCategory.id];
      return next;
    });
    setEditingCategories((prev) => ({ ...prev, [activeCategory.id]: false }));
  };

  const handleStartEdit = () => {
    setDrafts((prev) => ({
      ...prev,
      [activeCategory.id]: [...savedValues],
    }));
    setEditingCategories((prev) => ({ ...prev, [activeCategory.id]: true }));
  };

  const handleCancelEdit = () => {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[activeCategory.id];
      return next;
    });
    setEditingCategories((prev) => ({ ...prev, [activeCategory.id]: false }));
  };

  const handleConfirmReset = async () => {
    await resetCategoryScores({
      rowNumber: student.rowNumber,
      account: student.account || '',
      categoryId: activeCategory.id,
    });
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[activeCategory.id];
      return next;
    });
    setEditingCategories((prev) => ({ ...prev, [activeCategory.id]: false }));
    setResetDialogOpen(false);
  };

  const handleBackToList = () => {
    if (hasAnyUnsavedDraft) {
      setLeaveDialogOpen(true);
      return;
    }
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <PageHeader
        title="Ruang Penilaian"
        subtitle="Sistem Penilaian RPL · PPG UIN Jakarta"
        userLabel={profile?.name || profile?.account || 'Pengguna'}
        roleLabel="Tim Penilai"
        onLogout={logout}
      />

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-[34px] pt-6 pb-10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-2">
          <div>
            <div className="text-[#397bd5] uppercase tracking-[0.13em] text-[10px] font-extrabold">
              Penilaian Peserta
            </div>
            <h1 className="font-display text-[22px] sm:text-2xl font-extrabold text-[#173b68] mt-1 mb-1">
              {student.name}
            </h1>
            <p className="text-[#7b8ba0] text-xs">
              Pilih kategori dokumen, periksa isi dokumen, lalu isi instrumen penilaian.
            </p>
          </div>

          <button
            type="button"
            onClick={handleBackToList}
            className="self-start sm:self-auto border border-[#9dbce7] bg-white rounded-[10px] px-[18px] py-3 text-[#173b68] text-[13px] font-extrabold hover:bg-[#f4f8ff] transition-colors"
          >
            ← Kembali ke Daftar Peserta
          </button>
        </div>

        <div className="bg-white border border-[#e7edf4] rounded-[18px] px-5 py-[18px] rpl-shadow flex justify-between items-center gap-4">
          <div>
            <div className="text-[#397bd5] uppercase tracking-[0.13em] text-[10px] font-extrabold">
              Peserta yang Dinilai
            </div>
            <p className="mt-1 mb-0 text-[11px] text-[#7b8ba0]">
              Nomor Akun: <strong className="text-[#24364b]">{student.account || '-'}</strong>
            </p>
          </div>
          <div className="text-right min-w-[130px]">
            <strong className="text-[#397bd5] font-display text-[19px] font-extrabold">
              {student.progress}%
            </strong>
            <span className="block text-[#7b8ba0] text-[10px] mt-0.5">
              {student.completedIndicators}/{student.totalIndicators || TOTAL_INDICATORS} indikator terisi
            </span>
          </div>
        </div>

        <CategoryTabs
          categories={categories}
          activeCategoryId={activeCategory.id}
          onSelectCategory={setActiveCategoryId}
          scoresByCategory={student.scores}
          draftsByCategory={unsavedMap}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-5">
            <DocumentViewer
              doc={student.docs?.[activeCategory.id]}
              categoryTitle={activeCategory.title}
              categoryLabel={activeCategory.label}
            />
          </div>

          <div className="lg:col-span-7">
            <RubricCard
              category={activeCategory}
              indicators={indicators}
              values={currentValues}
              savedValues={savedValues}
              isEditing={isEditing}
              isLocked={isLocked}
              isMutating={isMutating}
              onSelectScore={handleSelectScore}
              onSave={handleSave}
              onStartEdit={handleStartEdit}
              onCancelEdit={handleCancelEdit}
              onRequestReset={() => setResetDialogOpen(true)}
            />
          </div>
        </div>
      </main>

      <ConfirmDialog
        isOpen={resetDialogOpen}
        title="Reset Nilai Kategori"
        message={`Reset semua nilai pada tiga indikator kategori "${activeCategory.label}" untuk ${student.name}? Nilai yang tersimpan di spreadsheet akan dikosongkan.`}
        confirmLabel="Ya, Reset Nilai"
        confirmVariant="danger"
        loading={isMutating}
        onConfirm={handleConfirmReset}
        onCancel={() => setResetDialogOpen(false)}
      />

      <ConfirmDialog
        isOpen={leaveDialogOpen}
        title="Perubahan Belum Disimpan"
        message="Anda memiliki pilihan penilaian yang belum disimpan. Tetap kembali ke daftar peserta dan buang perubahan sementara?"
        confirmLabel="Ya, Kembali"
        confirmVariant="primary"
        onConfirm={() => {
          setLeaveDialogOpen(false);
          navigate('/');
        }}
        onCancel={() => setLeaveDialogOpen(false)}
      />
    </div>
  );
}
