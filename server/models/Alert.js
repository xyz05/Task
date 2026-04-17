const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
  type: { 
    type: String, 
    required: true, 
    enum: ['emergency', 'shortage'] 
  },
  severity: { 
    type: String, 
    required: true, 
    enum: ['low', 'medium', 'high'] 
  },
  location: { type: String, required: true },
  message: { type: String, required: true },
  status: { 
    type: String, 
    required: true, 
    enum: ['active', 'resolved'],
    default: 'active'
  },
  coordinates: { lat: { type: Number }, lng: { type: Number } },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Alert', AlertSchema);
