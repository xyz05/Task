const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');

// GET /api/status - Check if system is in crisis mode
router.get('/', async (req, res) => {
  try {
    const activeEmergency = await Alert.findOne({ 
      type: 'emergency', 
      severity: 'high', 
      status: 'active' 
    });

    res.json({
      crisisMode: !!activeEmergency,
      message: activeEmergency ? activeEmergency.message : 'System Normal'
    });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;
