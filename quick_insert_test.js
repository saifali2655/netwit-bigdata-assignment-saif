// quick_insert_test.js (fixed)
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/netwit';

async function run() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected');

  // ensure the model file is loaded and registered
  try {
    require('./models/Profile');
  } catch (e) {
    console.warn('Warning: require(models/Profile) failed to load directly:', e && e.message);
  }

  // pick model from mongoose registry
  const Profile = mongoose.models && mongoose.models.Profile;
  if (!Profile) {
    console.error('ERROR: Profile model not found via mongoose.models.Profile. Please check models/Profile.js export.');
    await mongoose.disconnect();
    process.exit(1);
  }

  const doc = {
    full_name: 'TEST USER ' + Date.now(),
    email: `test${Date.now()}@example.com`,
    mobile: '9999999999',
    location: 'test-location',
    job_title: 'Tester'
  };

  try {
    const r = await Profile.create(doc);
    console.log('Insert OK:', r._id.toString());
  } catch (err) {
    console.error('Insert ERROR:', err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
