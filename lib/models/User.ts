import mongoose, { Schema, Document } from 'mongoose'

export interface IUser extends Document {
  name: string
  email: string
  password: string
  role: 'admin' | 'pending' | 'approved' | 'suspended'
  createdAt: Date
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['admin', 'pending', 'approved', 'suspended'],
    default: 'pending',
  },
  createdAt: { type: Date, default: Date.now },
})

export const User =
  (mongoose.models?.User as mongoose.Model<IUser>) ||
  mongoose.model<IUser>('User', UserSchema)