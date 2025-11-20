require('dotenv').config();
const express = require('express');
require('express-async-errors');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const { User, ApiLog, Master } = require('./models');
const { Parser } = require('json2csv');

const app = express();
app.use(bodyParser.json());

const PORT = process.env.PORT || 8000;
const DEFAULT_COST = Number(process.env.DEFAULT_CREDIT_COST || 1);

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/netwit', {
  useNewUrlParser: true, useUnifiedTopology: true
}).then(() => console.log('MongoDB connected')).catch(err => {
  console.error('MongoDB connect error', err); process.exit(1);
});

async function apiAuthAndCharge(req, res, next) {
  const apiKey = req.header('x-api-key');
  if (!apiKey) return res.status(401).json({ error: 'API key required in x-api-key header' });

  const cost = Number(req.query.cost || DEFAULT_COST);

  const user = await User.findOneAndUpdate(
    { api_key: apiKey, credits: { $gte: cost } },
    { $inc: { credits: -cost } },
    { new: true }
  );

  if (!user) {
    const maybeUser = await User.findOne({ api_key: apiKey });
    if (!maybeUser) return res.status(401).json({ error: 'Invalid API key' });
    return res.status(402).json({ error: 'Insufficient Credits' });
  }

  req.user = user;
  req.creditsUsed = cost;
  next();
}

app.get('/api/data', apiAuthAndCharge, async (req, res) => {
  const start = Date.now();

  const {
    user_id, from, to, min_amount, max_amount, q,
    page = 1, limit = 50, format
  } = req.query;

  const filters = {};
  if (user_id) filters.user_id = user_id;
  if (from || to) filters.event_timestamp = {};
  if (from) filters.event_timestamp.$gte = new Date(from);
  if (to) filters.event_timestamp.$lte = new Date(to);
  if (min_amount || max_amount) filters.amount = {};
  if (min_amount) filters.amount.$gte = Number(min_amount);
  if (max_amount) filters.amount.$lte = Number(max_amount);
  if (q) {
    const regex = new RegExp(q.replace(/\*/g, '.*'), 'i');
    filters.normalized_field_x = { $regex: regex };
  }

  const skip = (Number(page) - 1) * Number(limit);
  const lim = Math.min(Number(limit), 1000);

  const [total, docs] = await Promise.all([
    Master.countDocuments(filters),
    Master.find(filters).sort({ ingestion_date: -1 }).skip(skip).limit(lim).lean()
  ]);

  const duration = Date.now() - start;

  const log = new ApiLog({
    user_id: req.user.user_id, api_key: req.user.api_key,
    endpoint: '/api/data', query: req.query,
    credits_used: req.creditsUsed, response_count: docs.length,
    duration_ms: duration
  });
  await log.save();

  const metadata = {
    total_records: total,
    page: Number(page),
    limit: lim,
    credits_used: req.creditsUsed,
    response_time_ms: duration
  };

  if (format && format.toLowerCase() === 'csv') {
    const fields = Object.keys(docs[0] || {});
    const parser = new Parser({ fields });
    const csv = parser.parse(docs);

    res.setHeader('Content-Disposition', 'attachment; filename="data.csv"');
    res.setHeader('Content-Type', 'text/csv');
    return res.send(csv);
  }

  return res.json({ metadata, data: docs });
});

function adminAuth(req, res, next) {
  const adminKey = req.header('x-admin-key');
  if (!adminKey || adminKey !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({ error: 'Admin auth failed' });
  }
  next();
}

app.post('/admin/create-user', adminAuth, async (req, res) => {
  const { user_id, api_key, credits = 0, tier = 'free' } = req.body;
  if (!user_id || !api_key) return res.status(400).json({ error: 'user_id and api_key required' });

  const user = new User({ user_id, api_key, credits, tier });
  await user.save();
  res.json({ ok: true, user: { user_id: user.user_id, api_key: user.api_key, credits: user.credits } });
});

app.post('/admin/assign-credits', adminAuth, async (req, res) => {
  const { api_key, credits } = req.body;
  if (!api_key || typeof credits !== 'number') return res.status(400).json({ error: 'api_key and numeric credits required' });

  const user = await User.findOneAndUpdate({ api_key }, { $inc: { credits: credits } }, { new: true });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ ok: true, user: { user_id: user.user_id, credits: user.credits } });
});

app.get('/admin/user/:api_key', adminAuth, async (req, res) => {
  const user = await User.findOne({ api_key: req.params.api_key }).lean();
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ ok: true, user });
});

app.get('/health', (req, res) => res.json({ ok: true }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error', message: err.message });
});

app.listen(PORT, () => console.log(`API running on port ${PORT}`));
