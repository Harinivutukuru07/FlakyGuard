import mongoose from 'mongoose';

const testResultSchema = new mongoose.Schema({
  runId: { type: mongoose.Schema.Types.ObjectId, ref: 'Run', required: true },
  commitSha: { type: String, required: true, trim: true },
  testName: { type: String, required: true, trim: true },
  status: { type: String, enum: ['pass', 'fail'], required: true },
  durationMs: { type: Number, min: 0, default: null }
}, { timestamps: true });

testResultSchema.index({ testName: 1, commitSha: 1 });
testResultSchema.index({ testName: 1, createdAt: -1 });

export default mongoose.model('TestResult', testResultSchema);
