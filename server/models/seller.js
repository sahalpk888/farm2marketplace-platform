import mongoose from "mongoose";


const sellerSchema=new mongoose.Schema({


    name:{type:String},
    username:{type:String},
    email:{type:String},
    password:{type:String},
    phone:{type:String},
    location: {
        address:String,
       type: { type: String, enum: ['Point'], default: 'Point' },  // ✅ THIS IS REQUIRED!
       coordinates: { type: [Number], default: [0, 0] }
    },
    
   


},{ timestamps: true })



sellerSchema.index({ location: "2dsphere" });


const Seller= mongoose.models.seller || mongoose.model('seller',sellerSchema)

export default Seller