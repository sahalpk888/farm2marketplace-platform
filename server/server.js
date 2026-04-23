import cookieParser from 'cookie-parser'
import express from 'express'
import cors from 'cors'
import connectDB from './configs/db.js'
import 'dotenv/config'
import userRouter from './routes/userRouter.js'
import driverRouter from './routes/driverRouter.js'
/*  */
import { Server } from 'socket.io';
import http from 'http';
import Driver from './models/Driver.js';
import setupOtpHandlers from './otpHandlers.js'
import connectCloudinary from './configs/cloudinary.js'
import Driverreg from './models/driver_register.js'
import multer from 'multer'
import fs from "fs";
import axios from "axios";
import FormData from "form-data";
import orderRouter from './routes/orderRoute.js'
import sellerRouter from './routes/sellerRoute.js'
import socketAuth from './middlewares/socketAuth.js'
import sellerOrder from './models/seller_order.js'
import sellerProduct from './models/seller_product.js'
import { getRouteInfo } from './route.js'

/* 
           ----- for running driver and user --------------------
             1.   http://localhost:5173/testdriver/123
              2.  http://localhost:5173/testuser

*/

const app=express()

const port=5000

await connectDB()
await connectCloudinary()

//allow multiple orgin
/* const allowedOrgin=['http://localhost:5173'] */
const allowedOrigins = [process.env.CLIENT_URL];
const httpServer = http.createServer(app);

app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,  // ✅ Put your frontend URL(s) here
    credentials: true
  }
});
//middleware
//app.use(express.json())
app.use(cookieParser())
/* app.use(cors({orgin: allowedOrgin,Credential:true})) */
app.use(cors({
  origin: allowedOrigins,     // ✅ 'origin' not 'orgin'
  credentials: true         // ✅ 'credentials' not 'Credential'
}));

console.log('Vision Key present?', !!process.env.GOOGLE_VISION_API_KEY)

app.get('/',(req,res)=>res.send("APi is working"));
app.use('/api/user',userRouter)
app.use('/api/seller',sellerRouter)
app.use('/api/driver',driverRouter)
app.use('/api',orderRouter)




/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */
const upload = multer({ dest: "uploads/" });


const PYTHON_SERVICE_URL = "http://10.96.85.227:5001/transcribe";
const TARGET_PHRASE = "namaste driver";

const normalize = (text) =>
  text.replace(/[^\w\s]/g, "").toLowerCase().trim();

app.post("/verify-speech", upload.single("audio"), async (req, res) => {
  let uploadedPath = null;

  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided" });
    }

    uploadedPath = req.file.path;

    const formData = new FormData();
    formData.append(
      "audio",
      fs.createReadStream(uploadedPath),
      req.file.originalname
    );

    const pythonResponse = await axios.post(
      PYTHON_SERVICE_URL,
      formData,
      {
        headers: formData.getHeaders(),
        timeout: 30000, // OK for Whisper
      }
    );

    if (!pythonResponse.data?.transcription) {
      throw new Error("Invalid transcription from Python service");
    }

    const transcription = normalize(pythonResponse.data.transcription);
    const target = normalize(TARGET_PHRASE);
    const isCorrect = transcription.includes(target);

    // ✅ Send response FIRST
    return res.status(200).json({
      transcription,
      targetPhrase: TARGET_PHRASE,
      isCorrect,
      result: isCorrect ? "correct" : "wrong",
    });

  } catch (error) {
    console.error("❌ Speech verify error:", error.message);

    return res.status(500).json({
      error: "Failed to process audio",
      details: error.message,
    });

  } finally {
    // ✅ Cleanup AFTER response safely
    if (uploadedPath && fs.existsSync(uploadedPath)) {
      fs.unlink(uploadedPath, (err) => {
        if (err) console.error("Cleanup error:", err.message);
      });
    }
  }
});

/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

let onlineDrivers = {};
let userSockets = {};
let sellerSockets = {};


// USE IT - add this one line before io.on("connection")    ✅✅✅✅✅✅✅✅   IMPORTANT STEP  ✅✅✅✅✅✅✅✅✅✅✅✅✅✅
io.use(socketAuth)  //⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬅️⬇️ (taken from middleware socketAuth.js)

io.on("connection", (socket) => {
  console.log("🔌 Socket connected:", socket.id);

  // User registration
  socket.on("UserOnline", ({ userId }) => {
    userSockets[userId] = socket.id;
    console.log(`✅ User ${userId} registered with socket ${socket.id}`);
  });

  // SELLER
  socket.on("SellerOnline", ({ sellerId }) => {
    sellerSockets[sellerId] = socket.id;
    console.log("Seller connected:", sellerId, socket.id);
  });

  // Setup OTP handlers for this socket
  setupOtpHandlers(socket, io, userSockets,sellerSockets);


  /* socket.on("sendPickupOTP", (data) => {
    console.log(">>> server received sendPickupOTP:", data, "from socket:", socket.id);
  }); */
  socket.on("joinChat", ({ chatId }) => {
    socket.join(chatId);
    console.log("Joined:", chatId);
  });

  socket.on("sendMessage", (data) => {
    io.to(data.chatId).emit("newMessage", data);
  });


  /* socket.on("UserOnline", ({ userId }) => {
    userSockets[userId] = socket.id;
    console.log(`✅ User ${userId} registered with socket ${socket.id}`);
  }); */

// cleanup when user disconnects
  socket.on("disconnect", () => {
    const userId = Object.keys(userSockets).find(id => userSockets[id] === socket.id);
    if (userId) delete userSockets[userId];
  });


  socket.on("rideAccepted", async ({ driverId,drivername,numberplate,orderId  }) => {

    await Driverreg.findByIdAndUpdate(driverId, {
    isOnRide: true
  });

  const order=await sellerProduct.findOne({orderId})

  const userId = order.userId;
  const sellerId = order.sellerId;

    //const userSocketId = userSockets[userId];
    const sellerSocketId = sellerSockets[sellerId];
    

    if (sellerSocketId) {
      io.to(sellerSocketId).emit("rideConfirmed", {
        orderId,
        driverId,
        drivername,
        numberplate,
        message: `Driver ${driverId} with ${drivername} accepted your ride 🚗,Numberplate is ${numberplate}`,
      });
      console.log(`📨 Notified user ${userId} about driver ${driverId}`);
    }


          // ✅ UPDATE ORDER IN DB
        await sellerProduct.findOneAndUpdate(
          { orderId },   // find order
          {
            driverId,
            drivername,
           
            numberplate,
            status: "ONGOING"
          }
        );
  });



  // Driver goes online
 /*  socket.on("driverOnline", async ({ driverId,lat,lng }) => {
    const driver = await Driver.findOne({ driverId });
    if (driver) {
      driver.isOnline = true;

        if (lat != null && lng != null && !isNaN(lat) && !isNaN(lng)) {
          updateData.location = {
            type: "Point",
            coordinates: [lng, lat]
          };
        }
      
      await driver.save();
      onlineDrivers[driverId] = socket.id; // store driverId → socketId
      console.log(`✅ Driver ${driverId} is online`);
    }
  }); */
    /* socket.on("driverOnline", async ({ driverId, lat, lng }) => {
    try {
      const driver = await Driver.findOne({ driverId });
      if (driver) {
        driver.isOnline = true;

        if (lat != null && lng != null && !isNaN(lat) && !isNaN(lng)) {
          driver.location = {
            type: "Point",
            coordinates: [lng, lat],
          };
        }

        await driver.save();
        onlineDrivers[driverId] = socket.id;
        console.log(`✅ Driver ${driverId} is online`);
      } else {
        console.log(`⚠️ Driver not found: ${driverId}`);
      }
    } catch (error) {
      console.error("❌ Error in driverOnline:", error);
    }
  });
 */
 socket.on("driverOnline", async ({ driverId, lat, lng }) => {
    try {
      console.log("📍 Driver online event:", { driverId, lat, lng });

      // ✅ Find by _id (MongoDB ObjectId) not driverId field
      const driver = await Driverreg.findById(driverId);
      
      if (!driver) {
        console.log(`⚠️ Driver not found: ${driverId}`);
        return;
      }

      // Update online status
      driver.isOnline = true;

      // Update location if provided
      if (lat != null && lng != null && !isNaN(lat) && !isNaN(lng)) {
        driver.location = {
          type: "Point",
          coordinates: [lng, lat],
        };
        console.log(`📍 Updated location for driver ${driverId}`);
      }

      await driver.save();
      
      // Map socket ID to driver ID
      onlineDrivers[driverId] = socket.id;
      
      console.log(`✅ Driver ${driverId} is online with socket ${socket.id}`);
      console.log(`📊 Total online drivers: ${Object.keys(onlineDrivers).length}`);

    } catch (error) {
      console.error("❌ Error in driverOnline:", error);
    }
  });
  //______________________________________________________________________________________________________________________

       

  socket.on("ridePass",async(data)=>{
      try{
          console.log("helloooooooooooooooooo",data);
    
     // Step 1 - get userId from cookie (safe) not from frontend
    const userId = socket.data.userId;  ///this comes from middleware socketAuth.js


    /* console.log("EEEEEEEEEEEEEEEEEEEEEEEEEEEEE",userId);
    console.log("🔍 ridePass userId:", userId);
  console.log("🔍 orderId:", data.orderId);
  console.log("🔍 onlineDrivers:", onlineDrivers); 

   console.log("=== ridePass triggered ===");
  console.log("userId from socket:", userId);
  console.log("orderId:", data.orderId);
  console.log("onlineDrivers map:", onlineDrivers);  // ← MOST IMPORTANT
  console.log("pickup coords:", data.pickupLat, data.pickupLng);
  console.log("weight:", data.weightvalue);


        const weightToTon = (parseFloat(data.weightvalue) || 0) / 1000;
 */

    // Step 2 - verify this order belongs to this user
  const order = await sellerProduct.findOne({
    orderId: data.orderId,
    userId: userId          // making sure this user owns this order
  })

  if (!order) {
    console.log("NOt belong to user")
  }else{
    console.log("Belong to user")
    console.log("order.userId:", order.userId);      // ADD THIS
console.log("Full order:", JSON.stringify(order)); // ADD THIS

    const [pickuplng,pickuplat]=order.pickup.coordinates;
    const [dropoutlng,dropoutlat]=order.dropout.coordinates;

    const route = await getRouteInfo(
        { lat:pickuplat, lng:pickuplng },
        { lat: dropoutlat, lng: dropoutlng }
      );
     

     // const item=await sellerProduct.findOne({orderId:data.orderId,userId});
     // const name=item._id;

      const pros = {
        orderId:order.orderId,
         userId: order.userId.toString(),
        dropout: order.dropout.address,
        pickup: order.pickup.address,
        item: order.item,
        weight: order.weight / 1000,
        pickupLat:pickuplat,
       pickupLng: pickuplng,
       dropoutLat: dropoutlat,
       dropoutLng: dropoutlng,
        distanceText: route.distanceText,
       durationText: route.durationText,
       

      };

      const[lng,lat]=order.pickup.coordinates;
   
    

    


      const availableDrivers = await Driverreg.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [lng, lat]
          },
          $maxDistance: 200000 // 20km
        }
      },
      isOnline: true,
      isOnRide: false,
      'vehicle.capacityTon': { $gte: pros.weight } // ✅ ONLY ADD THIS LINE
    }).limit(50);

    console.log(`🚗 Found ${availableDrivers.length} available drivers`);
    
    // Log each driver's details
    availableDrivers.forEach((driver, index) => {
      console.log(`Driver ${index + 1}:`, {
        _id: driver._id.toString(),
        location: driver.location,
        isOnline: driver.isOnline
      });
    });

    if (availableDrivers.length === 0) {
      console.log('⚠️ No drivers available in 20km radius');
      socket.emit("rideStatus", { 
        message: "No drivers available nearby." 
      });
      return;
    }

    // Send to each available driver
    let sentCount = 0;
    availableDrivers.forEach(driver => {
      const driverId = driver._id.toString();
      const sockId = onlineDrivers[driverId];
      
      console.log(`🔍 Checking driver ${driverId}:`, {
        hasSocketId: !!sockId,
        socketId: sockId,
        willSend: !!sockId
      });
      
      if (sockId) {
        console.log(`📨 Emitting 'newRide' to socket ${sockId}`);
        io.to(sockId).emit("newRide", pros);
        sentCount++;
        console.log(`✅ Sent to driver ${driverId}`);
      } else {
        console.log(`⚠️ Driver ${driverId} found in DB but no socket connection`);
      }
    });

    console.log(`✅ Total sent: ${sentCount}/${availableDrivers.length} drivers`);

    socket.emit("rideStatus", { 
      message: `Ride request sent to ${sentCount} driver(s).` 
    });


  }


   

  } catch (error) {
    console.error("❌ Error in rideRequest:", error);
    socket.emit("rideerror", { 
      message: "Error finding drivers." 
    });
  }
});
  // Driver disconnects
  socket.on("disconnect", async () => {
    console.log("❌ Socket disconnected:", socket.id);

    // Find driverId from the onlineDrivers map
    const driverId = Object.keys(onlineDrivers).find(id => onlineDrivers[id] === socket.id);
    if (driverId) {
      await Driver.updateOne({ driverId }, { $set: { isOnline: false } });
      delete onlineDrivers[driverId];
      console.log(`⚠️ Driver ${driverId} set offline`);
    }
  
  })




  //__________________________________________________________________________________________________________________________


 
socket.on("rideRequest", async (data) => {
  console.log("📦 Ride request:", data);
  console.log("📍 Pickup coordinates:", [data.pickupLng, data.pickupLat]);
  console.log("🗺️ Online drivers currently:", onlineDrivers);

  try {
    // ✅ Query with geospatial search
    const availableDrivers = await Driverreg.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [data.pickupLng, data.pickupLat]
          },
          $maxDistance: 20000 // 20km
        }
      },

    
      isOnline: true,
      isOnRide: false,
      'vehicle.capacityTon': { $gte: parseFloat(data.weightvalue) } // ✅ ONLY ADD THIS LINE
    }).limit(50);

    console.log(`🚗 Found ${availableDrivers.length} available drivers`);
    
    // Log each driver's details
    availableDrivers.forEach((driver, index) => {
      console.log(`Driver ${index + 1}:`, {
        _id: driver._id.toString(),
        location: driver.location,
        isOnline: driver.isOnline
      });
    });

    if (availableDrivers.length === 0) {
      console.log('⚠️ No drivers available in 20km radius');
      socket.emit("rideStatus", { 
        message: "No drivers available nearby." 
      });
      return;
    }

    // Send to each available driver
    let sentCount = 0;
    availableDrivers.forEach(driver => {
      const driverId = driver._id.toString();
      const sockId = onlineDrivers[driverId];
      
      console.log(`🔍 Checking driver ${driverId}:`, {
        hasSocketId: !!sockId,
        socketId: sockId,
        willSend: !!sockId
      });
      
      if (sockId) {
        console.log(`📨 Emitting 'newRide' to socket ${sockId}`);
        io.to(sockId).emit("newRide", data);
        sentCount++;
        console.log(`✅ Sent to driver ${driverId}`);
      } else {
        console.log(`⚠️ Driver ${driverId} found in DB but no socket connection`);
      }
    });

    console.log(`✅ Total sent: ${sentCount}/${availableDrivers.length} drivers`);

    socket.emit("rideStatus", { 
      message: `Ride request sent to ${sentCount} driver(s).` 
    });

  } catch (error) {
    console.error("❌ Error in rideRequest:", error);
    socket.emit("rideerror", { 
      message: "Error finding drivers." 
    });
  }
});
  // Driver disconnects
  socket.on("disconnect", async () => {
    console.log("❌ Socket disconnected:", socket.id);

    // Find driverId from the onlineDrivers map
    const driverId = Object.keys(onlineDrivers).find(id => onlineDrivers[id] === socket.id);
    if (driverId) {
      await Driver.updateOne({ driverId }, { $set: { isOnline: false } });
      delete onlineDrivers[driverId];
      console.log(`⚠️ Driver ${driverId} set offline`);
    }
  });
});
/* ------------------------------------------------------------ */
//let userValue = {};







/* -------------------------------------------------------------- */

/* app.listen(port,()=>{
    console.log(`Server is listening.....`)
})
 */
 // ✅ Create HTTP server from Express app
httpServer.listen(port,"0.0.0.0", () => console.log(`Server Listening running on port ${port}............`));