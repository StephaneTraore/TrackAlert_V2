import api from './api';
import { TheftReport, VehicleType } from '../types';

export const getTheftReports = async (): Promise<TheftReport[]> => {
  const response = await api.get('/reports');
  return response.data;
};

export const getTheftReportById = async (id: string): Promise<TheftReport> => {
  const response = await api.get(`/reports/${id}`);
  return response.data;
};

export const createTheftReport = async (data: {
  vehicleType: VehicleType;
  licensePlate?: string;
  description: string;
  photoURL?: string;
  location: {
    latitude: number;
    longitude: number;
    address?: string;
  };
}): Promise<TheftReport> => {
  const response = await api.post('/reports', data);
  return response.data;
};

export const updateTheftReport = async (id: string, data: Partial<TheftReport>): Promise<TheftReport> => {
  const response = await api.put(`/reports/${id}`, data);
  return response.data;
};

export const deleteTheftReport = async (id: string): Promise<void> => {
  await api.delete(`/reports/${id}`);
};

export const assignReport = async (reportId: string, officerId: string): Promise<TheftReport> => {
  const response = await api.put(`/reports/${reportId}/assign`, { officerId });
  return response.data;
};

export const addReportNote = async (reportId: string, note: string): Promise<TheftReport> => {
  const response = await api.post(`/reports/${reportId}/notes`, { note });
  return response.data;
};

export const updateReportStatus = async (
  reportId: string, 
  status: 'pending' | 'en_cours' | 'retrouve' | 'clos'
): Promise<TheftReport> => {
  const response = await api.patch(`/reports/${reportId}/status`, { status });
  return response.data;
};