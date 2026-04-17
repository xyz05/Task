const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');
const Alert = require('../models/Alert');

// GET /alerts - Get all alerts
router.get('/', authenticateToken, async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ timestamp: -1 });
    res.json(alerts);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// POST /alerts/create - Manual alert creation
router.post('/create', authenticateToken, authorizeRoles('admin', 'user'), async (req, res) => {
  const { type, severity, location, message } = req.body;
  try {
    const newAlert = new Alert({ type, severity, location, message });
    await newAlert.save();
    res.json(newAlert);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// POST /alerts/resolve - Mark alert as resolved
router.post('/resolve', authenticateToken, authorizeRoles('admin', 'user'), async (req, res) => {
  const { id } = req.body;
  try {
    const alert = await Alert.findByIdAndUpdate(id, { status: 'resolved' }, { new: true });
    if (!alert) return res.status(404).json({ msg: 'Alert not found' });
    res.json(alert);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// POST /alerts/crisis - Trigger city-wide crisis mode
router.post('/crisis', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  const { location, message } = req.body;
  try {
    const crisisAlert = new Alert({
      type: 'emergency',
      severity: 'high',
      location: location || 'all',
      message: message || 'CITY-WIDE CRISIS DECLARED. EMERGENCY PROTOCOLS ACTIVE.',
      status: 'active'
    });
    await crisisAlert.save();
    res.json(crisisAlert);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;
