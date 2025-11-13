const express = require('express');
const router = express.Router();
const { feedbackDB } = require('../config/db');

// POST /api/feedback - Save new feedback
router.post('/', async (req, res) => {
  try {
    const { name, email, dish, rating, comments } = req.body;

    // Validate required fields
    if (!name || !email || !dish || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, email, dish, and rating are required'
      });
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    // Create feedback document
    const feedbackDoc = {
      name,
      email,
      dish,
      rating: parseInt(rating),
      comments: comments || '',
      submitted_at: new Date().toISOString()
    };

    // Insert into CouchDB
    const result = await feedbackDB.insert(feedbackDoc);

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      id: result.id,
      rev: result.rev
    });
  } catch (error) {
    console.error('Error saving feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save feedback',
      error: error.message
    });
  }
});

// GET /api/feedback - Fetch all feedback
router.get('/', async (req, res) => {
  try {
    const result = await feedbackDB.list({ include_docs: true });
    
    const feedbackList = result.rows
      .filter(row => row.doc && !row.id.startsWith('_design'))
      .map(row => ({
        id: row.doc._id,
        name: row.doc.name,
        email: row.doc.email,
        dish: row.doc.dish,
        rating: row.doc.rating,
        comments: row.doc.comments,
        submitted_at: row.doc.submitted_at
      }));

    res.json({
      success: true,
      count: feedbackList.length,
      feedback: feedbackList
    });
  } catch (error) {
    console.error('Error fetching feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch feedback',
      error: error.message
    });
  }
});

// GET /api/feedback/export - Export feedback as CSV
router.get('/export', async (req, res) => {
  try {
    const result = await feedbackDB.list({ include_docs: true });
    
    const feedbackList = result.rows
      .filter(row => row.doc && !row.id.startsWith('_design'))
      .map(row => row.doc);

    if (feedbackList.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No feedback data available to export'
      });
    }

    // Create CSV header
    const headers = ['ID', 'Name', 'Email', 'Dish', 'Rating', 'Comments', 'Submitted At'];
    const csvHeader = headers.join(',') + '\n';

    // Create CSV rows
    const csvRows = feedbackList.map(feedback => {
      return [
        feedback._id || '',
        `"${(feedback.name || '').replace(/"/g, '""')}"`,
        `"${(feedback.email || '').replace(/"/g, '""')}"`,
        `"${(feedback.dish || '').replace(/"/g, '""')}"`,
        feedback.rating || '',
        `"${(feedback.comments || '').replace(/"/g, '""')}"`,
        feedback.submitted_at || ''
      ].join(',');
    }).join('\n');

    const csvContent = csvHeader + csvRows;

    // Set headers for file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=feedback_export.csv');
    res.send(csvContent);
  } catch (error) {
    console.error('Error exporting feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export feedback',
      error: error.message
    });
  }
});

module.exports = router;