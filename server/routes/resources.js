const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');
const Resource = require('../models/Resource');
const Alert = require('../models/Alert');

const THRESHOLD = 10; // Example threshold

// GET /resources - Get all resources
router.get('/', authenticateToken, async (req, res) => {
  try {
    const resources = await Resource.find().sort({ timestamp: -1 });
    res.json(resources);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// GET /resources/:type - Get resources by type
router.get('/:type', authenticateToken, async (req, res) => {
  try {
    const resources = await Resource.find({ type: req.params.type });
    res.json(resources);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// POST /resources/update - Update resource quantity and check threshold
router.post('/update', authenticateToken, authorizeRoles('admin', 'user'), async (req, res) => {
  const { id, available, used } = req.body;
  try {
    let resource = await Resource.findById(id);
    if (!resource) return res.status(404).json({ msg: 'Resource not found' });

    resource.available = available !== undefined ? available : resource.available;
    resource.used = used !== undefined ? used : resource.used;
    resource.timestamp = new Date();
    await resource.save();

    // Logic: If available < threshold → create alert automatically
    if (resource.available < THRESHOLD) {
      const existingAlert = await Alert.findOne({ 
        location: resource.location, 
        type: 'shortage', 
        status: 'active' 
      });

      if (!existingAlert) {
        const newAlert = new Alert({
          type: 'shortage',
          severity: resource.available < (THRESHOLD / 2) ? 'high' : 'medium',
          location: resource.location,
          message: `Low ${resource.type} levels at ${resource.location}: ${resource.available} units remaining.`,
          status: 'active'
        });
        await newAlert.save();
      }
    }

    res.json(resource);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// DEMO: POST /resources/demo/stress - Simulate high demand (All resources low)
router.post('/demo/stress', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    await Resource.updateMany({}, { 
      available: 5, 
      used: 95, 
      timestamp: new Date() 
    });
    
    // Create alerts for all low resources to show system reaction
    const resources = await Resource.find();
    for (const res of resources) {
      const newAlert = new Alert({
        type: 'shortage',
        severity: 'high',
        location: res.location,
        message: `DEMO STRESS: Critical ${res.type} failure at ${res.location}.`,
        status: 'active'
      });
      await newAlert.save();
    }
    
    res.json({ msg: 'Demo Stress Test Active' });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// DEMO: POST /resources/demo/reset - Reset system to healthy state
router.post('/demo/reset', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    await Resource.updateMany({}, { 
      available: 100, 
      used: 20, 
      timestamp: new Date() 
    });
    await Alert.updateMany({ status: 'active' }, { status: 'resolved' });
    res.json({ msg: 'Demo System Reset' });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;
