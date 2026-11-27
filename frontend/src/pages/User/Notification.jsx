import React, { useState } from 'react'
import { useEffect } from 'react';
import socket from "./Socket";

const Notification = () => {

  const[otp,setOtp]=useState('')

    
   useEffect(() => {
    

    const handleRideConfirmed = async (data) => {
      console.log("✅ PICKUP CONFIRMED:", data);
      alert("🎉 " );
      
    }

    const handleDropOtp = (data) => {
    console.log("🔐 Drop OTP received:", data.otp);
    setOtp(data.otp);

};


      

    const handlePickupConfirmed = (data) => {
      console.log("✅ PICKUP CONFIRMED:", data);
      alert("🎉 " + data.message);  
      setOtp(data.message)
    };

    const handleRideStatus = (data) => {
      console.log("🔔 RIDE STATUS:", data);
      alert(data.message);
    };

    const handleRideError = (data) => {
      console.log("❌ RIDE ERROR:", data);
      alert(data.message);
    };

 

    const handleDropoutConfirmed = (data) => {
      console.log("✅ DROPOUT CONFIRMED:", data);
      alert("🎉 " + data.message);
    };

    const handledropout = (data) => {
      console.log("✅ DROPOUT CONFIRMED:", data);
      alert("🎉 " + data.message);
    };


    // Register all event listeners
    socket.on("rideConfirmed", handleRideConfirmed);
    socket.on("rideStatus", handleRideStatus);
    socket.on("rideerror", handleRideError);
   
    socket.on("pickupConfirmed", handlePickupConfirmed);
    socket.on("LastotpResult", handledropout);
    socket.on("DropoutConfirmed", handleDropoutConfirmed);
    socket.on("dropoutOtpGenerate", handleDropOtp);
  

    // Cleanup
    return () => {
  
      socket.off("pickupConfirmed", handlePickupConfirmed);
      socket.off("dropoutOtpGenerate", handleDropOtp);
        socket.off("rideConfirmed", handleRideConfirmed);
      socket.off("rideStatus", handleRideStatus);
      socket.off("rideerror", handleRideError);
      socket.off("LastotpResult", handledropout);
      socket.off("DropoutConfirmed", handleDropoutConfirmed);
      
    };

  }, []); 








  return (
    <div>
      

      <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl shadow-lg p-6 text-white">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Pickup OTP
              </h3>
              
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 text-center">
                <p className="text-sm mb-2 text-yellow-100">Share this code with driver</p>
                <p className="text-5xl font-bold tracking-widest mb-2">{otp}</p>
                <p className="text-xs text-yellow-100">Keep this code secure</p>
              </div>
            </div>
    </div>
  )
}

export default Notification