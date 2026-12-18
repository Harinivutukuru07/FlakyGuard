import mongoose from 'mongoose';

const runSchema = new mongoose.Schema({
  commitSha: { type: String, required: true, trim: true, index: true },
  branch: { type: String, trim: true, default: 'unknown' },
  totalTests: { type: Number, required: true, min: 0 }
}, { timestamps: true });

export default mongoose.model('Run', runSchema);
