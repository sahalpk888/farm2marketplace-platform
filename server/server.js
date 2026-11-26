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
import Driver from './models/driver.js';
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
import aiRouter from './routes/aiRoute.js'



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



app.use(cookieParser())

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
app.use('/api/ai',aiRouter)






let onlineDrivers = {};
let userSockets = {};
let sellerSockets = {};


// ✅✅✅✅✅✅✅✅
io.use(socketAuth)  

io.on("connection", (socket) => {
                          console.log("🔌 Socket connected:", socket.id);

                          // User registration
                          socket.on("UserOnline", ({ userId }) => {
                            userSockets[userId] = socket.id;
                            console.log(`✅ User ${userId} registered with socket ${socket.id}`);
                          });

                          // SELLER
                        socket.on("SellerOnline", () => {
                          const sellerId = socket.data.sellerId;

                          if (!sellerId) {
                            console.log("❌ Seller ID missing");
                            return;
                          }

                          sellerSockets[sellerId] = socket.id;
                          console.log("✅ Seller connected:", sellerId, socket.id);
                        });

                          // Setup OTP handlers for this socket
                          setupOtpHandlers(socket, io, userSockets,sellerSockets);



                          socket.on("joinChat", ({ chatId }) => {
                            socket.join(chatId);
                            console.log("Joined:", chatId);
                          });

                          socket.on("sendMessage", (data) => {
                            io.to(data.chatId).emit("newMessage", data);
                          });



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


                                      

                                        // Step 2 - verify this order belongs to this user
                                        const sellerId = socket.data.sellerId;

                                        console.log("🔍 Seller ID from socket:", sellerId);
                                        console.log("🔍 Requested order ID:", data.orderId);

                                        const order = await sellerProduct.findOne({
                                          orderId: data.orderId,
                                          sellerId: sellerId
                                        });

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
                                  $maxDistance: 200000 // 20km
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



httpServer.listen(port,"0.0.0.0", () => console.log(`Server Listening running on port ${port}............`));