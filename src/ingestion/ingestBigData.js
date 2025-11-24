const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const Profile = require('../../models/Profile');


const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/netwit';
const BATCH_SIZE = parseInt(process.env.BATCH_SIZE, 10) || 5000;

async function main() {
 const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');
const argv = yargs(hideBin(process.argv))
  .option('file', { type: 'string', demandOption: true })
  .argv;

  const filePath = path.resolve(argv.file);
  console.log('Ingest file:', filePath);

  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB');

  const stream = fs.createReadStream(filePath).pipe(csv({ mapHeaders: ({ header }) => header.trim() }));
  let batch = [];
  let processed = 0;
  let inserted = 0;
  let duplicates = 0;

  const seenKeys = new Set();

  for await (const row of stream) {
    processed++;

    const normalize = (v) => (typeof v === 'string' ? v.trim() : '');

    const doc = {
      full_name: normalize(row['Full name'] || row['FullName'] || ''),
      industry: normalize(row['Industry'] || ''),
      job_title: normalize(row['Job title'] || row['Job Title'] || ''),
      email: (normalize(row['Emails'] || row['Email'] || '') || '').toLowerCase(),
      mobile: normalize(row['Mobile'] || ''),
      phone_numbers: normalize(row['Phone numbers'] || ''),
      company_name: normalize(row['Company Name'] || ''),
      location: normalize(row['Location'] || ''),
      linkedin_url: normalize(row['LinkedIn Url'] || row['LinkedIn'] || ''),
      skills: normalize(row['Skills'] || ''),
      inferred_salary: normalize(row['Inferred Salary'] || ''),
      years_experience: normalize(row['Years Experience'] || ''),
      summary: normalize(row['Summary'] || '')
    };

    // build dedupe key
   let key = '';

if (doc.email && doc.email.length > 0) {
  key = `E:${doc.email}`;
} else if (doc.linkedin_url && doc.linkedin_url.length > 0) {
  key = `L:${doc.linkedin_url}`;
} else {
  // fallback even if values are short
  key = `N:${doc.full_name || 'no-name'}|${doc.location || 'no-location'}`;
}


    if (key && seenKeys.has(key)) {
      duplicates++;
      continue;
    }
    if (key) seenKeys.add(key);

    batch.push(doc);

    if (batch.length >= BATCH_SIZE) {
      try {
        const res = await Profile.insertMany(batch, { ordered: false });
        inserted += Array.isArray(res) ? res.length : 0;
      } catch (err) {
        // ignore duplicate/partial errors, count inserted if available
        if (err && err.insertedCount) inserted += err.insertedCount;
      }
      console.log(`Processed ${processed} — inserted ${inserted} — duplicates ${duplicates}`);
      batch = [];
      // prevent seenKeys from growing forever
      if (seenKeys.size > 200000) seenKeys.clear();
    }
  }

  // flush remaining
  if (batch.length) {
    try {
      const res = await Profile.insertMany(batch, { ordered: false });
      inserted += Array.isArray(res) ? res.length : 0;
    } catch (err) {
      if (err && err.insertedCount) inserted += err.insertedCount;
    }
  }

  console.log(`Finished. Total processed: ${processed}, inserted: ${inserted}, duplicates skipped: ${duplicates}`);
  await mongoose.disconnect();
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
