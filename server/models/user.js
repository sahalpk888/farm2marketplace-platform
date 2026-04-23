import mongoose from "mongoose";


const userSchema=new mongoose.Schema({
    name:{type:String,required:true},
    username:{type:String,required:true},
    email:{type:String,required:true},
    password:{type:String,required:true},
    phone:{type:String,required:true},
    location: {
        address:String,
       type: { type: String, enum: ['Point'], default: 'Point' },  // ✅ THIS IS REQUIRED!
       coordinates: { type: [Number], default: [0, 0] }
    },

   
    
},{minimize:true})

userSchema.index({ location: '2dsphere' });


const User= mongoose.models.user || mongoose.model('user',userSchema)

export default User