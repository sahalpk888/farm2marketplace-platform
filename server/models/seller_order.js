import mongoose from "mongoose";

const SellerOrderSchema = new mongoose.Schema(
  {
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref:"seller",
      required: true,
 
    },

    category: String,
    item: String,
    rate: Number,
    qty:Number,
    photo:String,
    

   
  },
  { timestamps: true }
);

const sellerOrder= mongoose.models.sellerorder || mongoose.model('sellerorder',SellerOrderSchema)
export default sellerOrder