import { create } from 'zustand';
import { AppState, TheftReport, Notification, ReportStats } from '@/types';
import api from '@/utils/api';

interface AppStore extends AppState {
  fetchTheftReports: () => Promise<void>;
  fetchReportsStats: () => Promise<void>;
  createReport: (data: Partial<TheftReport>) => Promise<TheftReport>;
  updateReport: (id: string, data: Partial<TheftReport>) => Promise<TheftReport>;
  updateStatus: (reportId: string, status: TheftReport['status']) => Promise<void>;
  assignToOfficer: (reportId: string, officerId: string) => Promise<void>;
  addNote: (reportId: string, note: string) => Promise<void>;
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  setupNotifications: () => () => void;
}

const useAppStore = create<AppStore>((set, get) => ({
  theftReports: [],
  notifications: [],
  reportStats: null,
  isLoading: false,
  error: null,

  fetchTheftReports: async () => {
    set({ isLoading: true, error: null });
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await api.get('/reports');
      console.log('Reports fetched:', response.data);
      set({ theftReports: response.data, isLoading: false });
    } catch (error) {
      console.error('Error fetching reports:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch reports',
        isLoading: false,
        theftReports: []
      });
    }
  },

  fetchReportsStats: async () => {
    try {
      const response = await api.get('/reports/stats/overview');
      set({ reportStats: response.data });
    } catch (error) {
      console.error('Error fetching report stats:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to fetch stats' });
    }
  },

  createReport: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/reports', data);
      const newReport = response.data;
      set(state => ({ 
        theftReports: [...state.theftReports, newReport],
        isLoading: false
      }));
      return newReport;
    } catch (error) {
      console.error('Error creating report:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create report',
        isLoading: false
      });
      throw error;
    }
  },

  updateReport: async (id, data) => {
    try {
      const response = await api.put(`/reports/${id}`, data);
      set(state => ({
        theftReports: state.theftReports.map(report =>
          report._id === id ? response.data : report
        )
      }));
      return response.data;
    } catch (error) {
      console.error('Error updating report:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to update report' });
      throw error;
    }
  },

  updateStatus: async (reportId, status) => {
    try {
      const response = await api.put(`/reports/${reportId}/status`, { status });
      set(state => ({
        theftReports: state.theftReports.map(report =>
          report._id === reportId ? response.data : report
        )
      }));
    } catch (error) {
      console.error('Error updating status:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to update status' });
      throw error;
    }
  },

  assignToOfficer: async (reportId, officerId) => {
    try {
      const response = await api.put(`/reports/${reportId}/assign`, { officerId });
      set(state => ({
        theftReports: state.theftReports.map(report =>
          report._id === reportId ? response.data : report
        )
      }));
    } catch (error) {
      console.error('Error assigning officer:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to assign officer' });
      throw error;
    }
  },

  addNote: async (reportId, content) => {
    try {
      const response = await api.post(`/reports/${reportId}/notes`, { content });
      set(state => ({
        theftReports: state.theftReports.map(report =>
          report._id === reportId ? response.data : report
        )
      }));
    } catch (error) {
      console.error('Error adding note:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to add note' });
      throw error;
    }
  },

  fetchNotifications: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/notifications');
      const transformedNotifications = response.data.map((notification: any) => ({
        ...notification,
        id: notification._id,
        _id: undefined
      }));
      set({ notifications: transformedNotifications, isLoading: false });
    } catch (error) {
      console.error('Error fetching notifications:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch notifications',
        isLoading: false
      });
    }
  },

  markAsRead: async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      set(state => ({
        notifications: state.notifications.map(notification => 
          notification.id === id ? { ...notification, read: true } : notification
        )
      }));
    } catch (error) {
      console.error('Error marking notification as read:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to mark as read' });
    }
  },

  markAllAsRead: async () => {
    try {
      await api.put('/notifications/read-all');
      set(state => ({
        notifications: state.notifications.map(notification => ({ ...notification, read: true }))
      }));
    } catch (error) {
      console.error('Error marking all as read:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to mark all as read' });
    }
  },

  setupNotifications: () => {
    const ws = new WebSocket(`${import.meta.env.VITE_WS_URL || 'ws://localhost:5000'}/notifications`);
    
    ws.onmessage = (event) => {
      const notification = JSON.parse(event.data);
      const transformedNotification = {
        ...notification,
        id: notification._id,
        _id: undefined
      };
      set(state => ({
        notifications: [transformedNotification, ...state.notifications]
      }));
    };

    return () => ws.close();
  }
}));

export default useAppStore;