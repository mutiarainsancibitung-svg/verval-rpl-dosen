import { useCallback, useEffect, useMemo, useState } from 'react';
import { call } from '../services/api';
import { CATEGORY_DEFINITIONS, mergeCategoriesWithMetadata } from '../constants/categories';
import { computeStudentSummary, formatPercentage } from '../utils/format';
import { normalizeStudents } from '../utils/normalize';
import { useAuth } from '../context/AuthContext';
import { useToast } from './useToast';

export function useReviewerData() {
  const { token, isAuthenticated, role } = useAuth();
  const { showToast } = useToast();

  const [categories, setCategories] = useState(CATEGORY_DEFINITIONS);
  const [indicators, setIndicators] = useState([]);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(token && isAuthenticated && role === 'reviewer'));
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState('');

  const categoryIds = useMemo(() => categories.map((c) => c.id), [categories]);

  const fetchInitial = useCallback(async () => {
    if (!token || !isAuthenticated || role !== 'reviewer') {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const res = await call('getInitialData', {}, token);
      const mergedCategories = mergeCategoriesWithMetadata(res.categories);
      setCategories(mergedCategories);
      setIndicators(
        Array.isArray(res.indicators)
          ? res.indicators.filter((item) => item && typeof item === 'object')
          : []
      );
      setStudents(normalizeStudents(res.students, mergedCategories.map((c) => c.id)));
    } catch (err) {
      setError(err.message || 'Gagal memuat data penilaian.');
    } finally {
      setIsLoading(false);
    }
  }, [token, isAuthenticated, role]);

  useEffect(() => {
    fetchInitial();
  }, [fetchInitial]);

  const refreshStudents = useCallback(async () => {
    if (!token) return;
    setIsRefreshing(true);
    try {
      const res = await call('getReviewerStudents', {}, token);
      setStudents(normalizeStudents(res.students, categoryIds));
      showToast('Data peserta berhasil diperbarui.', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui data peserta.', 'error');
    } finally {
      setIsRefreshing(false);
    }
  }, [token, categoryIds, showToast]);

  const saveCategoryScores = useCallback(
    async ({ rowNumber, account, categoryId, scores }) => {
      if (!token) return null;
      setIsMutating(true);
      try {
        const res = await call(
          'saveCategoryScores',
          { rowNumber, account, categoryId, scores },
          token
        );

        setStudents((prev) =>
          prev.map((student) => {
            if (Number(student.rowNumber) !== Number(rowNumber)) return student;
            const nextScores = {
              ...student.scores,
              [categoryId]: Array.isArray(res.savedScores) ? [...res.savedScores] : [...scores],
            };
            const summary = computeStudentSummary(nextScores, categoryIds);
            return {
              ...student,
              scores: nextScores,
              completedIndicators: res.completedIndicators ?? summary.completedIndicators,
              progress: res.progress ?? summary.progress,
              complete: res.studentComplete ?? summary.complete,
              status: res.status || summary.status,
            };
          })
        );

        showToast('Penilaian kategori berhasil disimpan.', 'success');
        return res;
      } catch (err) {
        showToast(err.message || 'Gagal menyimpan penilaian.', 'error');
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [token, categoryIds, showToast]
  );

  const resetCategoryScores = useCallback(
    async ({ rowNumber, account, categoryId }) => {
      if (!token) return null;
      setIsMutating(true);
      try {
        const res = await call(
          'resetCategoryScores',
          { rowNumber, account, categoryId },
          token
        );

        setStudents((prev) =>
          prev.map((student) => {
            if (Number(student.rowNumber) !== Number(rowNumber)) return student;
            const nextScores = {
              ...student.scores,
              [categoryId]: [null, null, null],
            };
            const summary = computeStudentSummary(nextScores, categoryIds);
            return {
              ...student,
              scores: nextScores,
              completedIndicators: res.completedIndicators ?? summary.completedIndicators,
              progress: res.progress ?? summary.progress,
              complete: res.studentComplete ?? summary.complete,
              status: res.status || summary.status,
            };
          })
        );

        showToast('Nilai kategori berhasil direset.', 'info');
        return res;
      } catch (err) {
        showToast(err.message || 'Gagal mereset nilai kategori.', 'error');
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [token, categoryIds, showToast]
  );

  const counts = useMemo(() => {
    const total = students.length;
    const completed = students.filter((s) => s.complete).length;
    const pending = total - completed;
    const progress = formatPercentage(completed, total);
    return { total, completed, pending, progress };
  }, [students]);

  return {
    categories,
    indicators,
    students,
    counts,
    isLoading,
    isRefreshing,
    isMutating,
    error,
    reloadInitial: fetchInitial,
    refreshStudents,
    saveCategoryScores,
    resetCategoryScores,
  };
}
