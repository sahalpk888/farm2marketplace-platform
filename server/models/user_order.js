import mongoose from "mongoose";

const ActiveOrderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
 
    },

    orderId: String,
    selectedItem: String,
    weightvalue: String,
    pickup: String,
    dropout: String,
    distanceText: String,
    durationText: String,

    driverId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    drivername: String,
    numberplate: String,

    status: {
      type: String,
      enum: ["ACTIVE", "COMPLETED", "CANCELLED"],
      default: "ACTIVE",
    },
  },
  { timestamps: true }
);

const userOrder= mongoose.models.activeOrder || mongoose.model('activeOrder',ActiveOrderSchema)
export default userOrder
