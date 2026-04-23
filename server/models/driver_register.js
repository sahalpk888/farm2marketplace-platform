
import mongoose, { Schema } from "mongoose";


const LicenseSchema = new mongoose.Schema({
  number: { type: String, required: true },
  type: { type: String },
  licenseType: { type: String },
  dob: { type: String },
  bloodGroup: { type: String },
  address: { type: String },
  photoUrl: { type: String }, // S3 / Cloudinary URL
});

const VehicleSchema = new mongoose.Schema({
  category: { type: String, required: true }, // LCV / MCV / HCV
  capacityTon: { type: Number, required: true },
  numberplate: { type: String, required: true,},
  numberPlatePhotoUrl: { type: String },
});



// ✅ ADD THIS - Define ActiveRide Schema
const ActiveRideSchema = new mongoose.Schema({
  orderId: { type: String },
  userId: { type: String },
  pickup: { type: String },
  dropout: { type: String },
  pickupLat: { type: Number },
  pickupLng: { type: Number },
  dropoutLat: { type: Number },
  dropoutLng: { type: Number },
  distanceText: { type: String },
  durationText: { type: String },
  steps: { type: Array },
  status: { 
    type: String, 
    enum: ['accepted', 'pickup_verified', 'in_transit'],
    default: 'accepted'
  },
  pickupVerified: { type: Boolean, default: false },
  acceptedAt: { type: Date, default: Date.now }
});

const Driverregister = new mongoose.Schema({
     fullName: { type: String, required: true },
    email: {type: String,required: true,unique: true,lowercase: true,},
    password: { type: String, required: true },
    license: LicenseSchema,
    vehicle: VehicleSchema,
    location: {
       type: { type: String, enum: ['Point'], default: 'Point' },  // ✅ THIS IS REQUIRED!
       coordinates: { type: [Number], default: [0, 0] }
    },
    isOnline:{type:Boolean,default:false},
   
    isOnRide: {type: Boolean,default: false,index: true},     //used when a driver accept the order next time he will not get next request as isonride:True means already in order.so given to only whose onride:false

    driverId:{type:String},

    
     // ✅ Use the schema here (not assign values)
  activeRide: { type: ActiveRideSchema, default: null },


},{ timestamps: true })

Driverregister.index({ location: '2dsphere' });

const Driverreg=mongoose.models.driverRegister || mongoose.model('driverRegister',Driverregister)
export default Driverreg



