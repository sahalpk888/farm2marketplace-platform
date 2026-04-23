import jwt from "jsonwebtoken";
import DriverRegister from "../../frontend/src/pages/driverRegister.jsx";


const protectDriver=async(req,res,next)=>{   /////////////// used for mobile app
    try{
          console.log("🔐 protectDriver middleware hit");
        console.log("📋 Headers:", req.headers);
        const authHeader=req.headers.authorization

            if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized",
      });
    }

    const token=authHeader.split(" ")[1];
    const decode=jwt.verify(token,process.env.JWT_SECRET_API);


     // ✅ IMPORTANT: Fetch the full driver object from database
    const driver = await DriverRegister.findById(decode.id);


     if (!token) {
      console.log("❌ No token found");
      return res.status(401).json({ success: false, message: "No token provided" });
    }
    
    console.log("🎫 Token received:", token.substring(0, 20) + "...");

    req.driverId=decode.id;
    console.log("✅ Token verified, driverId:", req.driverId);
    // ✅ Attach both driver object and driverId
    req.driver = driver; // Full driver object
    req.driverId = decode.id; // Driver ID

    next();

    }catch(err){
      console.log("❌ protectDriver error:", err.message);
         return res.status(401).json({
      success: false,
      message: "Invalid token",
    });


    }
}

export default protectDriver;