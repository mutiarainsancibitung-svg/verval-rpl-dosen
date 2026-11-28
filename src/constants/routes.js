export const ROUTES = {
  REVIEWER_LOGIN: '/',
  REVIEWER_LIST: '/',
  REVIEWER_DETAIL: '/peserta/:rowNumber',
  ADMIN_LOGIN: '/admin/login',
  ADMIN_DASHBOARD: '/admin',
};

export function buildParticipantDetailPath(rowNumber) {
  return `/peserta/${rowNumber}`;
}
