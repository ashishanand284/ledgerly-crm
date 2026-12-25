/**
 * Invoice Service
 * Handles invoice API calls
 */
import api from './api';

export const invoiceService = {
  getAll: async (params = {}) => {
    const response = await api.get('/invoices', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/invoices/${id}`);
    return response.data;
  },

  create: async (invoiceData) => {
    const response = await api.post('/invoices', invoiceData);
    return response.data;
  },

  update: async (id, invoiceData) => {
    const response = await api.put(`/invoices/${id}`, invoiceData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/invoices/${id}`);
    return response.data;
  },

  getOverdue: async () => {
    const response = await api.get('/invoices/overdue');
    return response.data;
  },

  uploadFile: async (id, formData) => {
    const response = await api.post(`/invoices/${id}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  downloadFile: async (id) => {
    const response = await api.get(`/invoices/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  refreshStatus: async (id) => {
    const response = await api.post(`/invoices/${id}/refresh-status`);
    return response.data;
  }
};

export default invoiceService;