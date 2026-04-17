const express = require('express');
const router = express.Router();
const axios = require('axios');
const { authenticateToken } = require('../middleware/authMiddleware');

const Resource = require('../models/Resource');
const Alert = require('../models/Alert');

// GET /prediction - Get AI prediction for resource usage
router.get('/', authenticateToken, async (req, res) => {
  const { history, resourceId } = req.query; // history=1,2,3,4
  if (!history) return res.status(400).json({ msg: 'Usage history required' });

  try {
    const data = { history: history.split(',').map(Number) };
    const AI_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    const aiRes = await axios.post(`${AI_URL}/predict`, data);
    const analysisRes = await axios.post(`${AI_URL}/analyze`, data);

    const predictedDemand = aiRes.data.predicted_demand;

    // Crisis Logic: If predicted demand > available
    if (resourceId) {
      const resource = await Resource.findById(resourceId);
      if (resource && predictedDemand > resource.available) {
        const existingCrisis = await Alert.findOne({
          type: 'emergency',
          location: resource.location,
          status: 'active'
        });

        if (!existingCrisis) {
          const crisisAlert = new Alert({
            type: 'emergency',
            severity: 'high',
            location: resource.location,
            message: `CRISIS MODE: Predicted demand (${predictedDemand.toFixed(1)}) exceeds available ${resource.type} (${resource.available}) at ${resource.location}.`,
            status: 'active'
          });
          await crisisAlert.save();
        }
      }
    }

    res.json({
      prediction: predictedDemand,
      analysis: analysisRes.data.analysis
    });
  } catch (err) {
    res.status(500).send('AI Service Error');
  }
});

module.exports = router;
