import Driver from "../models/driver.js";
import axios from "axios"
import Driverreg from "../models/driver_register.js";
import bcrypt from "bcryptjs"
import { v2 as cloudinary } from "cloudinary";
import connectCloudinary from "../configs/cloudinary.js";
import jwt from "jsonwebtoken"
import RideHistory from "../models/driver_history.js";
import sellerProduct from "../models/seller_product.js";


export const driver_register=async(req,res)=>{
    try{
        const{driverId,name,location,isOnline,lat,lng}=req.body;
        const driver = await Driver.create({ driverId, name, location,lat,lng });
        res.json({ message: "Driver registered successfully", driver });
    }catch(err){
        res.json({ success:false,message:err.message});
    }

}

export const allDrivers=async(req,res)=>{
    try{
        const drivers=await Driver.find();
        res.json(drivers)
    }catch(err){
         res.json({ success:false,message:err.message});

    }
}
/* 
export const updateLocation=async(req,res)=>{
    try{
        const{driverId,lat,lng}=req.body;
        const driver=await Driver.findOneAndUpdate(
            {driverId},{lat,lng},{ new: true, runValidators: true }
        );

    }
    catch (err) {
        console.error("update-location error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
} */

export const updateLocation = async (req, res) => {
  try {

    // Get driverId from authenticated user (via middleware)
    //const { driverId, lat, lng } = req.body;
     console.log('📍 Update location request');
    console.log('req.driverId:', req.driverId); // ✅ From middleware
    console.log('req.body:', req.body);

    // ✅ Use req.driverId instead of req.driver._id
    const driverId = req.driverId;
    const { lat, lng, address } = req.body;
    if ( lat == null || lng == null) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const driver = await Driverreg.findByIdAndUpdate(
      driverId,
              // find by driverId
     /*  { lat, lng }, */         // update only these fields
      { 
        location: {
          type: "Point",
          coordinates: [lng, lat] // [longitude, latitude]
        },
    
      },
      { new: true, runValidators: true } // return the updated doc
    );

    if (!driver) {
      return res.status(404).json({ success: false, message: "Driver not found" });
    }

    return res.json({ success: true, driver }); // returns updated driver with lat & lng
  } catch (err) {
    console.error("update-location error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};


export const cleanup= async (req, res) => {
  try {
    const result = await Driver.deleteMany({}); // Deletes all drivers
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};




export const RouteMap = async (req, res) => {
  const { origin, destination } = req.query;
  const apiKey = process.env.GOOGLE_API;

  if (!origin || !destination || !apiKey) {
    return res.status(400).json({ error: "Missing origin, destination, or API key" });
  }

  try {
    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/directions/json?origin=${origin}&destination=${destination}&alternatives=true&key=${apiKey}`
    );
    res.json(response.data.routes);
    
  } catch (err) {
    console.error("Backend error:", err.message);
    res.status(500).json({ error: "Failed to fetch routes" });
  }
};



export const registerDriver = async (req, res) => {
  try {
    console.log("📥 Received registration data:", {
      fullName: req.body.fullName,
      email: req.body.email,
      hasLicense: !!req.body.license,
      hasVehicle: !!req.body.vehicle,
    });

    const { fullName, email, password, license, vehicle } = req.body;

    // 1️⃣ Validate required fields
    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Missing fullName, email, or password",
      });
    }

    if (!license || !license.photoBase64) {
      return res.status(400).json({
        success: false,
        message: "Missing license data or image",
      });
    }

    if (!vehicle || !vehicle.photoBase64) {
      return res.status(400).json({
        success: false,
        message: "Missing vehicle data or image",
      });
    }

    // 2️⃣ Check if driver already exists
    const existingDriver = await Driverreg.findOne({ email: email.toLowerCase() });
    if (existingDriver) {
      return res.status(400).json({
        success: false,
        message: "Driver already registered with this email",
      });
    }

    // 3️⃣ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("✅ Password hashed");

    // 4️⃣ Upload license image to Cloudinary
    console.log("📤 Uploading license image...");
    const licenseUpload = await cloudinary.uploader.upload(
      license.photoBase64,
      {
        folder: "trucklink/licenses",
        resource_type: "image",
      }
    );
    console.log("✅ License uploaded:", licenseUpload.secure_url);

    // 5️⃣ Upload number plate image to Cloudinary
    console.log("📤 Uploading number plate image...");
    const plateUpload = await cloudinary.uploader.upload(
      vehicle.photoBase64,
      {
        folder: "trucklink/plates",
        resource_type: "image",
      }
    );
    console.log("✅ Plate uploaded:", plateUpload.secure_url);

    // 6️⃣ Remove base64 strings before saving to DB
    const { photoBase64: _l, photoUrl: _oldLicenseUrl, ...licenseClean } = license;
    const { photoBase64: _v, numberPlatePhotoUrl: _oldPlateUrl, ...vehicleClean } = vehicle;

    // 7️⃣ Generate unique driver ID
    const driverId = `DRV${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // 8️⃣ Create driver document
    const driverData = {
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      license: {
        ...licenseClean,
        photoUrl: licenseUpload.secure_url,
      },
      vehicle: {
        ...vehicleClean,
        numberPlatePhotoUrl: plateUpload.secure_url,
      },
      driverId,
      isOnline: false,
      location: {
        type: 'Point',
        coordinates: [0, 0]
      }
    };

    console.log("💾 Attempting to save driver:", {
      fullName: driverData.fullName,
      email: driverData.email,
      driverId: driverData.driverId,
    });

    const driverRegister = await Driverreg.create(driverData);
    
    console.log("✅ Driver saved to DB:", driverRegister._id);

    // 9️⃣ Verify the save
    const savedDriver = await Driverreg.findById(driverRegister._id);
    if (!savedDriver) {
      throw new Error("Driver was created but not found in database");
    }

    console.log("✅ Verified driver exists in DB");

    // 🔟 Return success response
    return res.status(201).json({
      success: true,
      message: "Driver registered successfully",
      driver: {
        id: driverRegister._id,
        fullName: driverRegister.fullName,
        email: driverRegister.email,
        driverId: driverRegister.driverId,
      },
    });

  } catch (err) {
    console.error("❌ Registration error:", err);
    
    // Handle duplicate key errors
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `A driver with this ${field} already exists`,
      });
    }

    // Handle validation errors
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: Object.values(err.errors).map(e => e.message),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed",
      error: err.message,
    });
  }
};





export const loginDriver=async(req,res)=>{
  try{
    const{email,password}=req.body
    if(!email || !password){
            return res.json({success:false,message:"EMail and Password required"})
    }
    const driver=await Driverreg.findOne({email})
    if (!driver) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch=await bcrypt.compare(password,driver.password)
     if(!isMatch){
                return res.json({success:false,message:"Invalid EMail or password"})
    
      }
      const token_val_driver= jwt.sign({id:driver._id},process.env.JWT_SECRET_API,{expiresIn:'7d'})
            console.log('✅ Login successful for:', email)
           
    
           
          
    
            return res.json({ success: true,token:token_val_driver,driver: {id: driver._id,email: driver.email,name: driver.fullName,}})

  }catch(err){
     console.log(err)
        res.json({success:false,message:err.message})


  }


}

export const  isdriverauth =async(req,res)=>{
  try{
    const driver = await Driverreg
      .findById(req.driverId)
      .select("-password");

      return res.json({
      success: true,
      driver,
    });

  }catch(err){
    return res.status(500).json({
      success: false,
      message: err.message,
    })

  }
}



export const onlineUpdate=async(req,res)=>{
  try{
    console.log("✅ onlineUpdate hit");
    console.log("📩 Body:", req.body);
    console.log("🆔 driverId:", req.driverId);

    const {isOnline} =req.body;

    // Prevent caching
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    
    if (typeof isOnline !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: "isOnline must be a boolean value"
      });
    }

    const driverId=req.driverId;

    if(!driverId){
      return res.status(400).json({success:false,message:"NO DRIVER FOUND"});
    }
    const driver=await Driverreg.findByIdAndUpdate(driverId,{isOnline},{new:true})
     console.log("🟢 Updated driver:", driver);
    res.json({
      success: true,
      message: `Driver is now ${isOnline ? "Online" : "Offline"}`
    });

  }catch(err){
     res.status(500).json({ success: false, message: err.message });

  }
}


export const driver_history_save = async (req, res) => {
  try {
    const ride = new RideHistory({
      ...req.body,
      driverId: req.driverId, // ✅ FORCE FROM JWT
    });

    await ride.save();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};


export const driver_history=async(req,res)=>{
  try {
     const driverId = req.driverId;
    const rides = await RideHistory.find({ driverId}).sort({ completedAt: -1 });

    const totalRides = rides.length;
    const totalEarnings = rides.reduce((sum, ride) => sum + (ride.fare || 0), 0);

    res.json({
      success: true,
      totalRides,
      totalEarnings,
      rides
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}


export const driver_accept=async(req,res)=>{
  try{

    const driverId = req.driverId;

     const { rideData } = req.body;

     const driver = await Driverreg.findById(driverId);

      if (!driver) {
      return res.status(404).json({ success: false, error: 'Driver not found' });
    }

    // ✅ Save active ride data
    driver.activeRide = {            /////////////this method is used for update the existing data in mongodb..
      orderId: rideData.orderId,
      userId: rideData.userId,
      pickup: rideData.pickup,
      dropout: rideData.dropout,
      pickupLat: rideData.pickupLat,
      pickupLng: rideData.pickupLng,
      dropoutLat: rideData.dropoutLat,
      dropoutLng: rideData.dropoutLng,
      distanceText: rideData.distanceText,
      durationText: rideData.durationText,
      steps: rideData.steps,
      status: 'accepted',
      pickupVerified: false
    };

     driver.isOnRide = true;

     await driver.save();

       res.json({ success: true, message: 'Active ride saved' });



  }catch(err){

    console.error(err);
    res.status(500).json({ success: false, error: err.message });

  }
}
export const driver_active = async (req, res) => {
  try {
    console.log('📥 GET /active called');
    const driverId = req.driverId;

    const driver = await Driverreg.findById(driverId);
    
    console.log('Driver found:', driver ? 'Yes' : 'No');
    console.log('Active ride:', driver?.activeRide);

    if (!driver || !driver.activeRide) {
      return res.json({ success: true, activeRide: null });
    }

    // ✅ Also return driver's location and online status
    res.json({ 
      success: true, 
      activeRide: driver.activeRide,
      driverLocation: driver.location, // ✅ Add this
      isOnline: driver.isOnline         // ✅ Add this
    });

  } catch (err) {
    console.error('❌ Error in driver_active:', err);
    res.status(500).json({ success: false, error: err.message });
  }
}

export const driver_pickupverify=async(req,res)=>{
   const driverId = req.driverId; 
    const { pickupVerified, status } = req.body;

    const driver = await Driverreg.findById(driverId);

    if (!driver || !driver.activeRide) {
      return res.status(404).json({ success: false, error: 'No active ride found' });
    }

    // ✅ Update active ride
    if (pickupVerified !== undefined) {
      driver.activeRide.pickupVerified = pickupVerified;
    }
    if (status) {
      driver.activeRide.status = status;
    }

    await driver.save();

     res.json({ success: true, activeRide: driver.activeRide });



}

export const driver_clear=async(req,res)=>{
   try {
   const driverId = req.driverId; 

    const driver = await Driverreg.findById(driverId);

    if (!driver) {
      return res.status(404).json({ success: false, error: 'Driver not found' });
    }

    // ✅ Clear active ride
    driver.activeRide = null;
    driver.isOnRide = false;

    await driver.save();

    res.json({ success: true, message: 'Active ride cleared' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
}


export const driver_cancelride=async(req,res)=>{
  try{

    const {orderId}=req.body;

    const order=await sellerProduct.findOne({orderId:orderId});

    order.status="TRY";
    order.save()

      

  }catch(err){
     console.error(err);
    res.status(500).json({ success: false, error: err.message });

  }
}