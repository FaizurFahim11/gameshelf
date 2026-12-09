import { db, nowISO } from './client';

export const reportReview = ({ reviewId, reporterId, reason }) =>
  db.post('/reports', { reviewId, reporterId, reason, status: 'open', createdAt: nowISO() });
export const getMyReports = (reporterId) => db.get(`/reports?reporterId=${reporterId}`);
export const getOpenReports = () => db.get('/reports?status=open&_expand=review&_sort=createdAt&_order=asc');
export const setReportStatus = (id, status) => db.patch(`/reports/${id}`, { status });
