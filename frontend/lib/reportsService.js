/**
 * Reports Service
 * Handles reports API calls
 */
import api from './api';

export const reportsService = {
  getMonthlyReport: async (params = {}) => {
    const response = await api.get('/reports/monthly', { params });
    return response.data;
  },

  getOutstandingReport: async (params = {}) => {
    const response = await api.get('/reports/outstanding', { params });
    return response.data;
  },

  getClientSummary: async (params = {}) => {
    const response = await api.get('/reports/client-summary', { params });
    return response.data;
  },

  getGstReport: async (params = {}) => {
    const response = await api.get('/reports/gst', { params });
    return response.data;
  },

  getTdsReport: async (params = {}) => {
    const response = await api.get('/reports/tds', { params });
    return response.data;
  }
};

export default reportsService;