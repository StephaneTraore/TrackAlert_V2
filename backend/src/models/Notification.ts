import mongoose, { Document, Schema } from 'mongoose';

export interface INotification extends Document {
  userId: Schema.Types.ObjectId;
  type: 'new_report' | 'status_update' | 'assignment' | 'message';
  title: string;
  message: string;
  read: boolean;
  relatedToId?: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    required: true,
    enum: ['new_report', 'status_update', 'assignment', 'message']
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  relatedToId: { type: Schema.Types.ObjectId, refPath: 'onModel' },
}, {
  timestamps: true
});

// Indexes
notificationSchema.index({ userId: 1 });
notificationSchema.index({ read: 1 });
notificationSchema.index({ createdAt: 1 });
notificationSchema.index({ type: 1 });

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);