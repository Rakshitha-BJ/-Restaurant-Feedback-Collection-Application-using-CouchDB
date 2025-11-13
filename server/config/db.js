const nano = require('nano');
require('dotenv').config();

// Encode credentials for URL
const user = encodeURIComponent(process.env.COUCH_USER);
const password = encodeURIComponent(process.env.COUCH_PW);
const host = process.env.COUCH_HOST;
const port = process.env.COUCH_PORT;

// Create CouchDB connection URL
const couchUrl = `http://${user}:${password}@${host}:${port}`;

// Initialize nano with the connection
const couch = nano(couchUrl);

// Get database instances
const feedbackDB = couch.use(process.env.DB_FEEDBACK);
const dishesDB = couch.use(process.env.DB_DISHES);

// Test connection function
const testConnection = async () => {
  try {
    const info = await couch.db.list();
    console.log('✅ Connected to CouchDB successfully!');
    console.log('Available databases:', info);
    return true;
  } catch (error) {
    console.error('❌ CouchDB connection failed:', error.message);
    return false;
  }
};

module.exports = {
  couch,
  feedbackDB,
  dishesDB,
  testConnection
};