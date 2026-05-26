import mongoose, { Schema } from 'mongoose'

const DocLogSchema = new Schema({
  employeeName: { type: String, default: '' },
  docType: { type: String, default: '' },
  format: { type: String, enum: ['pdf', 'docx'], default: 'docx' },
  generatedAt: { type: Date, default: Date.now },
})

export const DocLog =
  mongoose.models?.DocLog || mongoose.model('DocLog', DocLogSchema)
