const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  user_id: { type: String, required: true, unique: true },
  api_key: { type: String, required: true, unique: true },
  credits: { type: Number, default: 0 },
  tier: { type: String, default: 'free' },
}, { timestamps: true });

const ApiLogSchema = new mongoose.Schema({
  user_id: String,
  api_key: String,
  endpoint: String,
  query: Object,
  credits_used: Number,
  response_count: Number,
  duration_ms: Number,
  created_at: { type: Date, default: Date.now }
});

const MasterSchema = new mongoose.Schema({
  record_id: { type: String, index: true },
  source_file: String,
  ingestion_date: Date,
  event_timestamp: Date,
  user_id: String,
  amount: Number,
  currency: String,
  attributes: mongoose.Schema.Types.Mixed,
  normalized_field_x: String,
  _raw: mongoose.Schema.Types.Mixed
}, { timestamps: true });

MasterSchema.index({ ingestion_date: -1 });
MasterSchema.index({ user_id: 1 });
MasterSchema.index({ amount: 1 });

const User = mongoose.model('User', UserSchema);
const ApiLog = mongoose.model('ApiLog', ApiLogSchema);
const Master = mongoose.model('Master', MasterSchema);

module.exports = { User, ApiLog, Master };