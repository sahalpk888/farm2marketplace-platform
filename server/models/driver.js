import mongoose, { Schema } from "mongoose";

const driverSchema=new mongoose.Schema({
    
    driverId:{type:String,required:true},
    name:{type:String,required:true},
    /* location:{type:String,required:true}, */
    location: {
       type: { type: String, enum: ['Point'], default: 'Point' },  // ✅ THIS IS REQUIRED!
       coordinates: { type: [Number], default: [0, 0] }
    },
    isOnline:{type:Boolean,default:false},
    /* lat:{type:Number},
    lng:{type:Number} */

})

driverSchema.index({ location: '2dsphere' });





const Driver=mongoose.models.driver || mongoose.model('driver',driverSchema)

export default Driver
