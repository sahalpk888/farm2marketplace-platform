import React, { useEffect, useState } from 'react';
import socket from "./Socket";
import { useAppContext } from '../../context/AppContext';
import axios from 'axios';

const User_track = () => {



const { userDetails,orderdetails } = useAppContext()
  const [localOrderDetails, setLocalOrderDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)


  const { setorderdetails } = useAppContext();

    // Get userId from session
  const userId = userDetails?._id



 console.log("byeeeeeeeeeeeeeee:   ",orderdetails)



   useEffect(() => {
    const handleOtp = (data) => {
      console.log("🔔 OTP EVENT RECEIVED:", data);
      console.log("🔔 OTP VALUE:", data.otp);
      alert("Your OTP is: " + data.otp);
    };

    const handlePickupConfirmed = (data) => {
      console.log("✅ PICKUP CONFIRMED:", data);
      alert("🎉 " + data.message);
    };

    const handleDropoutConfirmed = async(data) => {
      console.log("✅ DROPOUT CONFIRMED:", data);
      alert("🎉 " + data.message);


           //perform after driver otp sucess status="COMpleted"
        try {
          await axios.patch(`${import.meta.env.VITE_API_URL}/api/ordercomplete/${orderdetails.orderId}`);
          console.log("✅ Order marked as COMPLETED");
          
          // Clear local state after completion
          setLocalOrderDetails(null);
          setorderdetails(null);
        } catch (err) {
          console.error("❌ Failed to complete order:", err);
        }
      
    };



    // Register event listeners
    socket.on("pickupOtpGenerate", handleOtp);
    socket.on("pickupConfirmed", handlePickupConfirmed);
    socket.on("DropoutConfirmed", handleDropoutConfirmed);

    // Cleanup
    return () => {
      socket.off("pickupOtpGenerate", handleOtp);
      socket.off("pickupConfirmed", handlePickupConfirmed);
      socket.off("DropoutConfirmed", handleDropoutConfirmed);
    };
  }, []); // Empty dependency array is fine

  useEffect(() => {
    if (!userDetails?._id) return;

    const loadActiveOrder = async () => {
      try {
        setLoading(true)
        // ✅ FIX 1: Use axios correctly (it returns data directly in res.data)
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/order/${userDetails._id}`
        );
        
        console.log("📦 Response from server:", res.data);
        
        if (res.data) {
          setLocalOrderDetails(res.data);
          setorderdetails(res.data);
          console.log("✅ Active order restored:", res.data);
        } else {
          console.log("⚠️ No active order found");
        }
      } catch (err) {
        console.error("❌ Error loading order:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadActiveOrder();
  }, [userDetails?._id]);

  // Show loading state
  if (loading) {
    return (
      <div className='flex justify-center mt-10'>
        <p className='text-xl'>Loading order history...</p>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className='flex justify-center mt-10'>
        <p className='text-xl text-red-600'>Error: {error}</p>
      </div>
    );
  }

  // Show no orders state
  if (!localOrderDetails) {
    return (
      <div className='flex justify-center mt-10'>
        <p className='text-xl'>No active orders found</p>
      </div>
    );
  }

  const handleCancelOrder=async()=>{

    try{

      const rep= await axios.patch(`${import.meta.env.VITE_API_URL}/api/order/${orderdetails.orderId}`)
      alert(rep.data.message);

       setLocalOrderDetails(null);
    setorderdetails(null);

    }catch(err){
      console.error("Cancel order failed:", err);

    }

  }
  const handleCompleteOrder=async()=>{

    try{

      const rep= await axios.patch(`${import.meta.env.VITE_API_URL}/api/ordercomplete/${orderdetails.orderId}`)
     
    }catch(err){
      console.error("Cancel order failed:", err);

    }

  }



 
 return (
   <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 py-8 px-4 mx-auto">
      {
        localOrderDetails?(
          <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Order Tracking</h1>
          <p className="text-gray-600">Track your delivery in real-time</p>
        </div>

        {/* Status Banner */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl shadow-lg p-6 mb-8 text-white">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-3 rounded-full">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold">Order Confirmed</h2>
                <p className="text-green-100">Driver is on the way to pickup location</p>
              </div>
            </div>
            <div className="bg-white/20 px-6 py-3 rounded-xl backdrop-blur-sm">
              <p className="text-sm text-green-100">Order ID</p>
              <p className="text-xl font-bold">{localOrderDetails.orderId}</p>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Left Column - Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Route Card */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Delivery Route
              </h3>
              
              <div className="space-y-4">
                {/* Pickup Location */}
                <div className="flex gap-4 pb-4 border-b border-gray-200">
                  <div className="flex flex-col items-center">
                    <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                    <div className="w-0.5 h-16 bg-blue-200"></div>
                  </div>
                  <div className="flex-1 pt-0">
                    <p className="text-sm font-semibold text-blue-600 mb-1">PICKUP LOCATION</p>
                    <p className="text-gray-800 font-medium">{localOrderDetails.pickup}</p>
                  </div>
                </div>

                {/* Distance & Duration */}
                <div className="flex gap-4 items-center pl-2">
                  <div className="flex-1 grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 rounded-xl p-3">
                      <p className="text-xs text-blue-600 font-semibold mb-1">DISTANCE</p>
                      <p className="text-lg font-bold text-gray-800">{localOrderDetails.distanceText}</p>
                    </div>
                    <div className="bg-green-50 rounded-xl p-3">
                      <p className="text-xs text-green-600 font-semibold mb-1">DURATION</p>
                      <p className="text-lg font-bold text-gray-800">{localOrderDetails.durationText}</p>
                    </div>
                  </div>
                </div>

                {/* Dropout Location */}
                <div className="flex gap-4 pt-4">
                  <div className="flex flex-col items-center">
                    <div className="w-0.5 h-16 bg-green-200"></div>
                    <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  </div>
                  <div className="flex-1 pt-12">
                    <p className="text-sm font-semibold text-green-600 mb-1">DROP LOCATION</p>
                    <p className="text-gray-800 font-medium">{localOrderDetails.dropout}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Package Details Card */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                Package Details
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4">
                  <p className="text-xs font-semibold text-purple-600 mb-2">ITEM CATEGORY</p>
                  <p className="text-lg font-bold text-gray-800">{localOrderDetails.selectedItem}</p>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4">
                  <p className="text-xs font-semibold text-orange-600 mb-2">WEIGHT</p>
                  <p className="text-lg font-bold text-gray-800">{localOrderDetails.weightvalue}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Driver & OTP */}
          <div className="space-y-6">
            {/* Driver Card */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Your Driver
              </h3>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 mb-4">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-3xl font-bold">
                    {localOrderDetails.drivername.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xl font-bold">{localOrderDetails.drivername}</p>
                    <p className="text-indigo-200 text-sm">Professional Driver</p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    <p className="text-sm">ID: {localOrderDetails.driverId}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                    </svg>
                    <p className="text-sm">Vehicle: {localOrderDetails.numberplate}</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
               
                <button className="flex-1 bg-white/20 backdrop-blur-sm text-white py-3 rounded-xl font-semibold hover:bg-white/30 transition-colors flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Chat
                </button>
              </div>
            </div>

            {/* OTP Card */}
           {/*  <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl shadow-lg p-6 text-white">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Pickup OTP
              </h3>
              
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 text-center">
                <p className="text-sm mb-2 text-yellow-100">Share this code with driver</p>
                <p className="text-5xl font-bold tracking-widest mb-2">{otp || '----'}</p>
                <p className="text-xs text-yellow-100">Keep this code secure</p>
              </div>
            </div> */}

            {/* User Info */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-500 mb-2">USER ID</h3>
              <p className="text-lg font-bold text-gray-800 break-all">{userId}</p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-center">
          <button className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg transition-all transform hover:scale-105 flex items-center gap-3"
            onClick={handleCancelOrder}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            Cancel Order
          </button>
        </div>
      </div>
        ):(
          <div>NO orders</div>
        )
      }
    </div>
);
};

export default User_track;