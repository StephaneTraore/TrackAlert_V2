export interface Notification {
  id: string;
  userId: string;
  type: 'new_report' | 'status_update' | 'assignment' | 'message';
  title: string;
  message: string;
  read: boolean;
  relatedToId?: string; // ID of the related report
  createdAt: string;
}