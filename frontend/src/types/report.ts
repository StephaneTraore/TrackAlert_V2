export type VehicleType = 'motorcycle' | 'bicycle' | 'scooter' | 'car' | 'other';

export interface TheftReport {
  _id: string;
  id: string;
  reportId: string;
  userId: {
    _id: string;
    displayName: string;
    email: string;
    phone?: string;
  };
  vehicleType: VehicleType;
  brand?: string;
  model?: string;
  vehicleModel?: string;
  color?: string;
  licensePlate?: string;
  description: string;
  photoURL?: string;
  location: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  status: 'pending' | 'en_cours' | 'retrouve' | 'clos';
  priority: 'high' | 'medium' | 'low';
  assignedTo?: {
    _id: string;
    displayName: string;
    email: string;
    phone?: string;
    grade: string;
    unite: string;
    commissariat: string;
  };
  notes?: Array<{
    userId: string;
    content: string;
    createdAt: Date;
  }>;
  createdAt: string;
  updatedAt: string;
}