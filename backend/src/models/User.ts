import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  firebaseUid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'admin' | 'citizen' | 'police';
  status: 'pending' | 'approved' | 'rejected';
  matricule?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  grade?: string;
  unite?: string;
  commissariat?: string;
  justification?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>({
  firebaseUid: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  displayName: { type: String, required: true },
  photoURL: { type: String },
  role: { 
    type: String, 
    required: true, 
    enum: ['admin', 'citizen', 'police']
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  matricule: { type: String, unique: true, sparse: true },
  firstName: { type: String },
  lastName: { type: String },
  phone: { type: String },
  grade: { type: String },
  unite: { type: String },
  commissariat: { type: String },
  justification: { type: String }
}, {
  timestamps: true
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ matricule: 1 });
userSchema.index({ role: 1, status: 1 });

export const User = mongoose.model<IUser>('User', userSchema);