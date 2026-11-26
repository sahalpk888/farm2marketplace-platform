import Driverreg from './models/driver_register.js'
import sellerProduct from './models/seller_product.js';

const otpStore={}

export default function setupOtpHandlers(socket,io,userSockets,sellerSockets){

  
 
        socket.on("sendPickupOTP",async({orderId})=>{

            const order = await sellerProduct.findOne({ orderId });
             if (!order) return;
             const sellerId = order.sellerId.toString();;


            const otp = Math.floor(1000 + Math.random() * 9000); // 4-digit
            otpStore[orderId] = otp;

            
           console.log("🔐 OTP for user:", sellerId, "=", otp);


            const targetSocket = sellerSockets[sellerId];


            console.log("Looking up userSockets[", sellerId, "] ->", targetSocket);
            if (targetSocket) {
            console.log("➡️ Emitting pickupOtpGenerate to socket:", targetSocket);

            io.to(targetSocket).emit("pickupOtpGenerate", { otp: String(otp) });

            } else {
            console.log("⚠️ No socket id found for seller", sellerId, "; sellerSockets:", sellerSockets);
            }



        });


        socket.on("verifypickup",async({orderId,otp})=>{

             const order = await sellerProduct.findOne({ orderId });
                if (!order) return;

                 const userId = order.userId.toString();;


            const storedotp=otpStore[orderId]

            if(String(storedotp)=== String(otp)){

                delete otpStore[orderId]; // ✅ important

                
                        // ✅ ADD THIS - mark order as completed
        await sellerProduct.findOneAndUpdate(
            { orderId },
            { status: "ACCEPTED" }
        );



                 socket.emit("otpVerificationResult", { 
                    success: true, 
                    message: "OTP verified successfully!" 
                });
                const userSocket = userSockets[userId];
          
                if (userSocket) {
                    io.to(userSocket).emit("pickupConfirmed", { 
                        message: "Driver has verified your pickup OTP. Ride started!" 
                    });
                }
            } else {
                console.log("❌ Invalid OTP for user:", sellerId);
                socket.emit("otpVerificationResult", { 
                    success: false, 
                    message: "Invalid OTP. Please try again." 
                });
            }

        })


  socket.on("sendDropOTP", async ({ orderId }) => {
    const order = await sellerProduct.findOne({ orderId });
    if (!order) return;
    
    const userId = order.userId.toString();;  // ← send to USER, not seller

    const otp = Math.floor(1000 + Math.random() * 9000);
    otpStore[orderId] = otp;

    console.log("🔐 Drop OTP for user:", userId, "=", otp);

    const targetSocket = userSockets[userId];  // ← userSockets, not sellerSockets

    if (targetSocket) {
        io.to(targetSocket).emit("dropoutOtpGenerate", { otp: String(otp) });
    } else {
        console.log("⚠️ No socket found for user", userId);
    }
});

        socket.on("verifydropout",async ({orderId,otp,driverId})=>{
              // 1️⃣ Get order (source of truth)
                    const order = await sellerProduct.findOne({ orderId });

                    if (!order) {
                        console.log("❌ Order not found");
                        return;
                    }

                    const userId = order.userId.toString();;

                    // 2️⃣ Get OTP
                    const storedotp = otpStore[orderId];

                    if (String(storedotp) === String(otp)) {

                        // ✅ delete OTP
                        delete otpStore[orderId];


                        // ✅ ADD THIS - mark order as completed
        await sellerProduct.findOneAndUpdate(
            { orderId },
            { status: "COMPLETED" }
        );


        

                        // 3️⃣ Respond to driver
                        socket.emit("LastotpResult", {
                        success: true,
                        message: "OTP verified successfully!"
                        });

                        // 4️⃣ Update driver status
                        await Driverreg.findByIdAndUpdate(driverId, {
                        isOnRide: false
                        });

                        // 5️⃣ Notify USER
                        const userSocket = userSockets[userId];

                        if (userSocket) {
                        io.to(userSocket).emit("DropoutConfirmed", {
                            message: "Ride Completed!"
                        });
                        }

                    } else {
                        console.log("❌ Invalid OTP");

                        socket.emit("LastotpResult", {
                        success: false,
                        message: "Invalid OTP. Please try again."
                        });
                    }


                })




      
        
    




}