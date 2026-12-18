import mongoose from 'mongoose';

const testSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  quarantined: { type: Boolean, default: false },
  quarantinedAt: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.model('Test', testSchema);
