/**
 * Dashboard Service
 * Handles dashboard API calls
 */
import api from './api';

export const dashboardService = {
  getSummary: async () => {
    const response = await api.get('/dashboard');
    return response.data;
  },

  getStatusDistribution: async () => {
    const response = await api.get('/dashboard/status-distribution');
    return response.data;
  },

  getTopClients: async (limit = 5) => {
    const response = await api.get('/dashboard/top-clients', { params: { limit } });
    return response.data;
  },

  getMonthlyTrend: async () => {
    const response = await api.get('/dashboard/monthly-trend');
    return response.data;
  }
};

export default dashboardService;