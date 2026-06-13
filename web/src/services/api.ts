import { api } from '../lib/axios';

export const appointmentService = {
  list: async (clinicId: string, startDate?: string, endDate?: string) => {
    const response = await api.get('/appointments', {
      params: { clinicId, startDate, endDate },
    });
    return response.data.appointments;
  },

  create: async (data: any) => {
    const response = await api.post('/appointments', data);
    return response.data;
  },

  complete: async (id: string) => {
    const response = await api.patch(`/appointments/${id}/complete`);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/appointments/${id}`);
    return response.data;
  },
};

export const transactionService = {
  list: async (clinicId: string, type?: string, status?: string) => {
    const response = await api.get('/transactions', {
      params: { clinicId, type, status },
    });
    return response.data.transactions;
  },

  create: async (data: any) => {
    const response = await api.post('/transactions', data);
    return response.data;
  },

  getSummary: async (clinicId: string) => {
    const response = await api.get('/transactions/summary', {
      params: { clinicId },
    });
    return response.data;
  },

  confirm: async (id: string) => {
    const response = await api.patch(`/transactions/${id}/confirm`);
    return response.data;
  },

  getChartData: async (clinicId: string) => {
    const response = await api.get('/transactions/chart', {
      params: { clinicId },
    });
    return response.data;
  },
};

export const patientService = {
  list: async (clinicId: string) => {
    const response = await api.get('/patients', {
      params: { clinicId },
    });
    return response.data.patients;
  },

  getById: async (id: string) => {
    const response = await api.get(`/patients/${id}`);
    return response.data.patient;
  },

  create: async (data: any) => {
    const response = await api.post('/patients', data);
    return response.data;
  },
};

export const servicesService = {
  list: async (clinicId: string) => {
    const response = await api.get('/services', {
      params: { clinicId },
    });
    return response.data.services;
  },

  create: async (data: any) => {
    const response = await api.post('/services', data);
    return response.data;
  },

  update: async (id: string, data: any) => {
    const response = await api.patch(`/services/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/services/${id}`);
  },
};

export const packageService = {
  list: async (clinicId: string) => {
    const response = await api.get('/packages', {
      params: { clinicId },
    });
    return response.data.packages;
  },

  create: async (data: any) => {
    const response = await api.post('/packages', data);
    return response.data;
  },

  assignToPatient: async (data: { patientId: string, packageId: string }) => {
    const response = await api.post('/packages/assign', data);
    return response.data;
  }
};


export const membershipService = {
  list: async (clinicId: string) => {
    const response = await api.get('/memberships', {
      params: { clinicId },
    });
    return response.data.members;
  },

  create: async (data: any) => {
    const response = await api.post('/memberships', data);
    return response.data;
  },

  delete: async (clinicId: string, userId: string) => {
    await api.delete(`/memberships/${clinicId}/${userId}`);
  },
};

export const dashboardService = {
  getStats: async (clinicId: string) => {
    const response = await api.get('/dashboard/stats', {
      params: { clinicId },
    });
    return response.data;
  },
};

export const clinicService = {
  update: async (clinicId: string, data: any) => {
    const response = await api.patch(`/clinics/${clinicId}`, data);
    return response.data;
  },

  getSettings: async (clinicId: string) => {
    const response = await api.get(`/clinics/${clinicId}/settings`);
    return response.data;
  },

  updateSettings: async (clinicId: string, data: any) => {
    const response = await api.patch(`/clinics/${clinicId}/settings`, data);
    return response.data;
  },
};
