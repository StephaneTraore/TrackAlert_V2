import { TheftReport } from './report';
import { Notification } from './notification';

export interface ReportStats {
  statusStats: Array<{
    _id: string;
    count: number;
  }>;
  vehicleTypeStats: Array<{
    _id: string;
    count: number;
  }>;
}

export interface AppState {
  theftReports: TheftReport[];
  notifications: Notification[];
  reportStats: ReportStats | null;
  isLoading: boolean;
  error: string | null;
}