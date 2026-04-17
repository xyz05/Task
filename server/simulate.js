const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Resource = require('./models/Resource');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/smart-resource-system';

mongoose.connect(MONGO_URI)
  .then(() => console.log('Simulation Engine Connected to MongoDB'))
  .catch(err => console.error('Connection Error:', err));

const simulateUsage = async () => {
  try {
    const resources = await Resource.find();
    
    for (const res of resources) {
      // Randomly fluctuation: -5 to +5 units
      const change = Math.floor(Math.random() * 11) - 5;
      
      let newAvailable = res.available - change;
      let newUsed = res.used + change;

      // Keep values realistic (min 0)
      newAvailable = Math.max(0, newAvailable);
      newUsed = Math.max(0, newUsed);

      const locations = {
        'Downtown': { lat: 40.7128, lng: -74.0060 },
        'Westside': { lat: 40.7300, lng: -74.0100 },
        'Uptown': { lat: 40.7800, lng: -73.9700 },
        'North-End': { lat: 40.8000, lng: -73.9500 }
      };

      res.coordinates = locations[res.location] || { lat: 40.7128, lng: -74.0060 };
      res.timestamp = new Date();

      await res.save();
      console.log(`[SIM] Updated ${res.type} at ${res.location}: Avail=${res.available}, Used=${res.used}`);
    }
  } catch (err) {
    console.error('Simulation Step Error:', err);
  }
};

console.log('--- SYSTEM SIMULATION STARTED (Interval: 5s) ---');
setInterval(simulateUsage, 5000);
