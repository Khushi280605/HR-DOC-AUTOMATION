import mongoose, { Schema } from 'mongoose'

const SettingsSchema = new Schema(
  {
    company: {
      name: { type: String, default: '' },
      cin: { type: String, default: '' },
      gst: { type: String, default: '' },
      website: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      address1: { type: String, default: '' },
      address2: { type: String, default: '' },
      city: { type: String, default: '' },
      pincode: { type: String, default: '' },
      signatoryName: { type: String, default: '' },
      signatoryDesignation: { type: String, default: '' },
      place: { type: String, default: '' },
      footerNote: { type: String, default: '' },
    },
    profile: {
      name: { type: String, default: '' },
      designation: { type: String, default: '' },
      employeeId: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
    },
    smtp: {
      host: { type: String, default: '' },
      port: { type: Number, default: 587 },
      user: { type: String, default: '' },
      pass: { type: String, default: '' },
    },
    notifications: {
      docGenerated: { type: Boolean, default: true },
      newEmployee: { type: Boolean, default: true },
      templateMissing: { type: Boolean, default: true },
      emailStatus: { type: Boolean, default: true },
      weeklySummary: { type: Boolean, default: false },
    },
    templates: [
      {
        value: { type: String, required: true },
        name: { type: String, required: true },
        exists: { type: Boolean, default: false },
        updatedAt: { type: String },
        size: { type: String },
      },
    ],
  },
  { timestamps: true },
)

export const Settings =
  mongoose.models?.Settings || mongoose.model('Settings', SettingsSchema)