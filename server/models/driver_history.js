// Change from CommonJS to ES6 module (since you're using export/import)
import mongoose from "mongoose";

const rideHistorySchema = new mongoose.Schema({
  driverId: String,
  orderId: String,
  userId: String,
  pickup: String,
  dropout: String,
  distance: String,
  duration: String,
  fare: Number,
  completedAt: {
    type: Date,
    default: Date.now
  }
});

const RideHistory = mongoose.model('RideHistory', rideHistorySchema);

export default RideHistory;  // ✅ ES6 export