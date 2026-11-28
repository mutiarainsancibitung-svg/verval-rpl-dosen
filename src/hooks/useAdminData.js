import { useCallback, useEffect, useState } from 'react';
import { call } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from './useToast';

const EMPTY_DASHBOARD = {
  totals: {
    totalStudents: 0,
    completedStudents: 0,
    pendingStudents: 0,
    progress: 0,
  },
  reviewers: [],
  students: [],
};

export function useAdminData() {
  const { token, isAuthenticated, role } = useAuth();
  const { showToast } = useToast();

  const [dashboard, setDashboard] = useState(EMPTY_DASHBOARD);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchInitial = useCallback(async () => {
    if (!token || !isAuthenticated || role !== 'admin') {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const res = await call('getInitialData', {}, token);
      setDashboard(res.dashboard || EMPTY_DASHBOARD);
    } catch (err) {
      setError(err.message || 'Gagal memuat dashboard admin.');
    } finally {
      setIsLoading(false);
    }
  }, [token, isAuthenticated, role]);

  useEffect(() => {
    fetchInitial();
  }, [fetchInitial]);

  const refreshDashboard = useCallback(async () => {
    if (!token) return;
    setIsRefreshing(true);
    try {
      const res = await call('getAdminDashboard', {}, token);
      setDashboard({
        totals: res.totals || EMPTY_DASHBOARD.totals,
        reviewers: Array.isArray(res.reviewers) ? res.reviewers : [],
        students: Array.isArray(res.students) ? res.students : [],
      });
      showToast('Dashboard admin berhasil diperbarui.', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui dashboard.', 'error');
    } finally {
      setIsRefreshing(false);
    }
  }, [token, showToast]);

  return {
    dashboard,
    isLoading,
    isRefreshing,
    error,
    reloadInitial: fetchInitial,
    refreshDashboard,
  };
}
