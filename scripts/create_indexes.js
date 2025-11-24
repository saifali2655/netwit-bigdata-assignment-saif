const mongoose = require('mongoose');
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/netwit';

// require model path relative to scripts folder
const ProfileModelPath = '../models/Profile';

async function run(){
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to Mongo');

  // require the model after connecting (ensures file loads)
  const Profile = require(ProfileModelPath);

  // get collection name (fallback to 'profiles')
  const collectionName = (Profile && Profile.collection && Profile.collection.name) ? Profile.collection.name : 'profiles';
  console.log('Using collection:', collectionName);

  // create indexes directly on the DB collection
  await mongoose.connection.db.collection(collectionName).createIndex({ email: 1 });
  await mongoose.connection.db.collection(collectionName).createIndex({ mobile: 1 });
  await mongoose.connection.db.collection(collectionName).createIndex({ linkedin_url: 1 });

  console.log('Indexes created');
  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err=>{ console.error(err); process.exit(1);});
