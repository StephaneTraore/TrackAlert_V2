import mongoose, { Document, Schema } from 'mongoose';

export interface ITheftReport extends Document {
  reportId: string;
  userId: Schema.Types.ObjectId;
  vehicleType: 'motorcycle' | 'bicycle' | 'scooter' | 'car' | 'other';
  brand?: string;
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
  assignedTo?: Schema.Types.ObjectId;
  notes: Array<{
    userId: Schema.Types.ObjectId;
    content: string;
    createdAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const theftReportSchema = new Schema<ITheftReport>({
  reportId: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  vehicleType: {
    type: String,
    required: true,
    enum: ['motorcycle', 'bicycle', 'scooter', 'car', 'other']
  },
  brand: { type: String },
  vehicleModel: { type: String },
  color: { type: String },
  licensePlate: { type: String },
  description: { type: String, required: true },
  photoURL: { type: String },
  location: {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    address: { type: String }
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'en_cours', 'retrouve', 'clos'],
    default: 'pending'
  },
  priority: {
    type: String,
    required: true,
    enum: ['high', 'medium', 'low'],
    default: 'medium'
  },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
  notes: [{
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

// Indexes
theftReportSchema.index({ userId: 1 });
theftReportSchema.index({ status: 1 });
theftReportSchema.index({ priority: 1 });
theftReportSchema.index({ assignedTo: 1 });
theftReportSchema.index({ 'location.latitude': 1, 'location.longitude': 1 });
theftReportSchema.index({ createdAt: 1 });

export const TheftReport = mongoose.model<ITheftReport>('TheftReport', theftReportSchema);