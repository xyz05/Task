const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema({
  type: { 
    type: String, 
    required: true, 
    enum: ['water', 'electricity', 'ambulance', 'hospital'] 
  },
  location: { type: String, required: true },
  available: { type: Number, required: true, default: 0 },
  used: { type: Number, required: true, default: 0 },
  coordinates: { lat: { type: Number }, lng: { type: Number } },
  timestamp: { type: Date, default: Date.now },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

module.exports = mongoose.model('Resource', ResourceSchema);
