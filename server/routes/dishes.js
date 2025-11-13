const express = require('express');
const router = express.Router();
const { dishesDB } = require('../config/db');

// GET /api/dishes - Fetch all dishes
router.get('/', async (req, res) => {
  try {
    // Fetch all documents from dishes database
    const result = await dishesDB.list({ include_docs: true });
    
    // Extract dish names from documents
    const dishes = result.rows
      .filter(row => row.doc && !row.id.startsWith('_design'))
      .map(row => ({
        id: row.doc._id,
        rev: row.doc._rev,
        name: row.doc.name,
        category: row.doc.category || 'Uncategorized',
        price: row.doc.price || 0
      }));

    res.json({
      success: true,
      count: dishes.length,
      dishes
    });
  } catch (error) {
    console.error('Error fetching dishes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dishes',
      error: error.message
    });
  }
});

// POST /api/dishes - Add new dish
router.post('/', async (req, res) => {
  try {
    const { name, category, price } = req.body;

    // Validate required fields
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Dish name is required'
      });
    }

    // Create dish document
    const dishDoc = {
      name,
      category: category || 'Uncategorized',
      price: parseFloat(price) || 0,
      created_at: new Date().toISOString()
    };

    // Insert into CouchDB
    const result = await dishesDB.insert(dishDoc);

    res.status(201).json({
      success: true,
      message: 'Dish added successfully',
      dish: {
        id: result.id,
        rev: result.rev,
        ...dishDoc
      }
    });
  } catch (error) {
    console.error('Error adding dish:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add dish',
      error: error.message
    });
  }
});

// PUT /api/dishes/:id - Update dish
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, price, rev } = req.body;

    // Validate required fields
    if (!name || !rev) {
      return res.status(400).json({
        success: false,
        message: 'Dish name and revision are required'
      });
    }

    // Get existing document
    const existingDoc = await dishesDB.get(id);

    // Update document
    const updatedDoc = {
      ...existingDoc,
      name,
      category: category || existingDoc.category || 'Uncategorized',
      price: parseFloat(price) || existingDoc.price || 0,
      updated_at: new Date().toISOString()
    };

    // Update in CouchDB
    const result = await dishesDB.insert(updatedDoc);

    res.json({
      success: true,
      message: 'Dish updated successfully',
      dish: {
        id: result.id,
        rev: result.rev,
        ...updatedDoc
      }
    });
  } catch (error) {
    console.error('Error updating dish:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update dish',
      error: error.message
    });
  }
});

// DELETE /api/dishes/:id - Delete dish
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rev } = req.query;

    if (!rev) {
      return res.status(400).json({
        success: false,
        message: 'Revision is required'
      });
    }

    // Delete from CouchDB
    await dishesDB.destroy(id, rev);

    res.json({
      success: true,
      message: 'Dish deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting dish:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete dish',
      error: error.message
    });
  }
});

module.exports = router;