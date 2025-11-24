const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema({
  full_name: String,
  industry: String,
  job_title: String,
  sub_role: String,
  industry_2: String,
  email: { type: String, index: true },
  mobile: { type: String, index: true },
  phone_numbers: String,

  company_name: String,
  company_industry: String,
  company_website: String,
  company_size: String,
  company_founded: String,

  location: String,
  locality: String,
  metro: String,
  region: String,

  skills: String,
  first_name: String,
  middle_initial: String,
  middle_name: String,
  last_name: String,

  birth_year: String,
  birth_date: String,
  gender: String,

  linkedin_url: { type: String, index: true },
  facebook_url: String,
  twitter_url: String,
  github_url: String,

  company_linkedin_url: String,
  company_twitter_url: String,

  company_location_name: String,
  company_location_locality: String,
  company_location_metro: String,
  company_location_region: String,
  company_location_geo: String,
  company_location_street: String,
  company_location_address_2: String,
  company_location_postal_code: String,
  company_location_country: String,
  company_location_continent: String,

  last_updated: String,
  start_date: String,
  job_summary: String,

  location_country: String,
  location_continent: String,
  street_address: String,
  address_line_2: String,
  postal_code: String,
  location_geo: String,

  linkedin_connections: String,
  inferred_salary: String,
  years_experience: String,
  summary: String,
  countries: String,
  interests: String,
}, { timestamps: true });

// Ensure model is registered only once (safe for hot reloads)
try {
  module.exports = mongoose.models && mongoose.models.Profile
    ? mongoose.models.Profile
    : mongoose.model('Profile', ProfileSchema);
} catch (e) {
  module.exports = mongoose.model('Profile', ProfileSchema);
}
