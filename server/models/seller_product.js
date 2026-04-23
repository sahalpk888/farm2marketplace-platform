import mongoose from "mongoose";

const SellerProductSchema = new mongoose.Schema(
  {
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref:"seller",
      
 
    },
    dropout: {
        address:String,
       type: { type: String, enum: ['Point'], default: 'Point' }, 
       coordinates: { type: [Number], default: [0, 0] }
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref:"user",
      required: true,
 
    },
    pickup: {
        address:String,
       type: { type: String, enum: ['Point'], default: 'Point' }, 
       coordinates: { type: [Number], default: [0, 0] }
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref:"sellerorder",
      required: true,
 
    },

  
    category:String,
    item:String,
    weight:Number,
    totalprice:Number,

    orderId: String,
     distanceText: String,
    durationText: String,
    drivername: String,
    driverId: {
          type: mongoose.Schema.Types.ObjectId,
          ref:"driverregister",
       },
    numberplate: String,

    status: {
      type: String,
      enum: ["PLACED","ACCEPTED", "CANCELLED","ONGOING","COMPLETED","TRY"],
      default: "PLACED",
    },



    

   
  },
  { timestamps: true }
);



SellerProductSchema.index({ location: "2dsphere" });

const sellerProduct= mongoose.models.sellerproduct || mongoose.model('sellerproduct',SellerProductSchema)

export default sellerProduct