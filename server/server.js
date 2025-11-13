const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const { testConnection } = require('./config/db');
const feedbackRoutes = require('./routes/feedback');
const dishesRoutes = require('./routes/dishes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/feedback', feedbackRoutes);
app.use('/api/dishes', dishesRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Restaurant Feedback API',
    endpoints: {
      health: '/api/health',
      dishes: '/api/dishes',
      feedback: '/api/feedback',
      submitFeedback: 'POST /api/feedback',
      exportFeedback: '/api/feedback/export'
    }
  });
});

// Start server
const startServer = async () => {
  // Test CouchDB connection first
  const connected = await testConnection();
  
  if (!connected) {
    console.error('⚠️  Warning: CouchDB connection failed. Server starting anyway...');
  }

  app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 API Endpoints:`);
    console.log(`   - GET  http://localhost:${PORT}/api/dishes`);
    console.log(`   - GET  http://localhost:${PORT}/api/feedback`);
    console.log(`   - POST http://localhost:${PORT}/api/feedback`);
    console.log(`   - GET  http://localhost:${PORT}/api/feedback/export\n`);
  });
};

startServer();