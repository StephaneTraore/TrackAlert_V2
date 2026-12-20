import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  firebaseUid?: string;
  email: string;
  displayName?: string;
  firstName: string;
  lastName: string;
  photoURL?: string;
  role: 'admin' | 'police' | 'citizen';
  status: 'pending' | 'approved' | 'rejected';
  matricule?: string;
  phone?: string;
  grade?: string;
  unite?: string;
  commissariat?: string;
  justification?: string;
  password?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    firebaseUid: { 
      type: String,
      required: false,
      default: undefined
    },
    email: { type: String, required: true, unique: true },
    displayName: { type: String },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    photoURL: { type: String },
    role: {
      type: String,
      enum: ['admin', 'police', 'citizen'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: function(this: any) {
        return this.role === 'citizen' || this.role === 'admin' ? 'approved' : 'pending';
      },
    },
    matricule: { type: String, unique: true, sparse: true },
    phone: { type: String },
    grade: { type: String },
    unite: { type: String },
    commissariat: { type: String },
    justification: { type: String },
    password: { type: String }
  },
  { 
    timestamps: true,
    toJSON: {
      transform: function(doc, ret) {
        // Générer displayName à partir de firstName et lastName si non défini
        if (!ret.displayName && ret.firstName && ret.lastName) {
          ret.displayName = `${ret.firstName} ${ret.lastName}`;
        }
        return ret;
      }
    }
  }
);

// Supprimer tous les index existants sur firebaseUid
userSchema.index({ firebaseUid: 1 }, { 
  unique: false,
  sparse: true,
  partialFilterExpression: { firebaseUid: { $exists: true, $ne: null } }
});

export const User = model<IUser>('User', userSchema); 