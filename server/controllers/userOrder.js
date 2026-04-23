import userOrder from "../models/user_order.js";



export const insert_order=async(req,res)=>{
    console.log("🔥 INSERT_ORDER HIT", req.body);

    try{
      console.log("🔍 req.userId:", req.userId)

        const { 
            orderId,
            selectedItem,
            weightvalue,
            pickup,
            dropout,
            distanceText,
            durationText,
            driverId,
            drivername,
            numberplate,}=req.body

            console.log("🔥 BODY RECEIVED:", req.body);

console.log("orderId:", orderId);


              if (!req.userId || !orderId) {
      return res.status(400).json({ message: "userId and orderId required" });
    }
       const activeOrder = await userOrder.create(
      {
        userId: req.userId, 
        orderId,
        selectedItem,
        weightvalue,
        pickup,
        dropout,
        distanceText,
        durationText,
        driverId,
        drivername,
        numberplate,
        status: "ACTIVE",
      }
    );

    res.status(200).json(activeOrder);

    }
    catch(err){
        console.error(err);
    res.status(500).json({ message: "Server error" });
    }
}


export const display_order=async(req,res)=>{
    try{
        const { userId } = req.params;
        
    const activeOrder = await userOrder.findOne({
      userId,
      status: "ACTIVE",
    }).sort({ createdAt: -1 });

    res.status(200).json(activeOrder || null);


    }catch(err)
    {
         console.error(err);
        res.status(500).json({ message: "Server error" });
        
    }

}



export const display_history_order = async (req, res) => {
  try {
    const { userId } = req.params;

    const orders = await userOrder.find({ userId })
      .sort({ createdAt: -1 }); // newest first (optional)

    res.status(200).json(orders); // 👈 ARRAY
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};




export const cancel_order = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId) {
      return res.status(400).json({ message: "orderId required" });
    }

    const cancelledOrder = await userOrder.findOneAndUpdate(
      { orderId, status: "ACTIVE" },      // only cancel active orders
      { status: "CANCELLED" },
      { new: true }
    );

    if (!cancelledOrder) {
      return res.status(404).json({ message: "Active order not found" });
    }

    res.status(200).json({
      message: "Order cancelled successfully",
      order: cancelledOrder,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};




export const complete_order = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId) {
      return res.status(400).json({ message: "orderId required" });
    }

    const completeOrder = await userOrder.findOneAndUpdate(
      { orderId, status: "ACTIVE" },      // only complete active orders
      { status: "COMPLETED" },
      { new: true }
    );

    if (!completeOrder) {
      return res.status(404).json({ message: "Active order not found" });
    }

    res.status(200).json({
      message: "Order completed successfully",
      order: completeOrder,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
