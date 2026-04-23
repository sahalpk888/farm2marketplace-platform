import React, { useEffect, useState } from 'react'
import { useAppContext } from '../../context/AppContext'
import axios from 'axios'
import socket from './../User/Socket'

const Seller_track = () => {
  /* const [items, setItems] = useState([
    { id: 1, item: 'Apple', category: 'Fruits', qty: 200, rate: 35 },
    { id: 2, item: 'Mango', category: 'Fruits', qty: 150, rate: 60 },
    { id: 3, item: 'Banana', category: 'Fruits', qty: 300, rate: 20 },
    { id: 4, item: 'Grapes', category: 'Fruits', qty: 80, rate: 90 },
    { id: 5, item: 'Watermelon', category: 'Fruits', qty: 50, rate: 25 },
  ]) */

    const[items,setItems]=useState([])

    const[otp,setOtp]=useState("")

    

/*   useEffect(()=>{

  },[otp]) */


  useEffect(()=>{

    const fetch= async()=>{
          try{
              const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/seller/sellertrack`,{
                      withCredentials: true
                    });

              console.log(res)
              setItems(res.data)


            }catch(err){
              console.log(err)
            }
    }

    const handleOtp = (data) => {
      console.log("🔔 OTP EVENT RECEIVED:", data);
      console.log("🔔 OTP VALUE:", data.otp);
      //alert("Your OTP is: " + data.otp);
      setOtp(data.otp)
    };

    const handleRideConfirmed = async (data) => {
      if (!orderRef.current) {
        console.error("❌ orderRef is null");
        return;
      }}

      const handlePickupConfirmed = (data) => {
      console.log("✅ PICKUP CONFIRMED:", data);
      alert("🎉 " + data.message);
    };

    



    fetch()

    socket.on("pickupOtpGenerate", handleOtp);
     socket.on("rideConfirmed", handleRideConfirmed);
        socket.on("pickupConfirmed", handlePickupConfirmed);

     return () => {
  
      socket.off("pickupOtpGenerate", handleOtp);
       socket.off("rideConfirmed", handleRideConfirmed);
          socket.off("pickupConfirmed", handlePickupConfirmed);
     }

  },[])

  const hello=async(id)=>{

    try{

      const resp=await axios.delete(`${import.meta.env.VITE_API_URL}/api/seller/sellertracked/${id}`,{
        withCredentials: true
      });

      if(resp.data.success){
        alert('item deleted.')

        setItems(prev => prev.filter(item => item._id !== id))   ///👉 keep everything except the one you deleted 
      }




    }catch(err){
      console.log(err)
    }

  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 w-full">

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">📦 Inventory Tracker</h2>
          <p className="text-slate-500 text-sm mt-1">Manage your listed products</p>
        </div>
        <span className="bg-white border border-slate-200 text-slate-600 text-sm font-semibold px-4 py-2 rounded-xl shadow-sm">
          Total: <span className="text-slate-900">{items.length}</span>
        </span>
      </div>

      {/* Table */}
      <div className="w-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        {/* Column Headers */}
        <div className="flex bg-slate-900 text-slate-400 text-xs font-bold uppercase tracking-widest">
          <div className="w-16 shrink-0 px-4 py-3 border-r border-slate-700">#</div>
          <div className="flex-1 px-4 py-3 border-r border-slate-700">Item</div>
          <div className="flex-1 px-4 py-3 border-r border-slate-700">Category</div>
          <div className="flex-1 px-4 py-3 border-r border-slate-700">Qty</div>
          <div className="flex-1 px-4 py-3 border-r border-slate-700">Rate</div>
          <div className="w-40 shrink-0 px-4 py-3">Action</div>
        </div>

        {/* Rows */}
        <div className="divide-y divide-slate-100">
          {items.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-sm">
              No products listed yet.
            </div>
          ) : (
            items.map((row, idx) => (
              <div
                key={row._id}
                className="flex items-center hover:bg-slate-50 transition-colors duration-150 border-l-4 border-l-green-400"
              >
                {/* # */}
                <div className="w-16 shrink-0 px-4 py-4 border-r border-slate-100">
             
                  <p className="font-bold text-slate-400 text-xs">{String(idx + 1).padStart(2, '0')}</p>
                </div>

                {/* Item */}
                <div className="flex-1 px-4 py-4 border-r border-slate-100">
                
                  <p className="font-bold text-slate-800 text-sm">{row.item}</p>
                </div>

                {/* Category */}
                <div className="flex-1 px-4 py-4 border-r border-slate-100">
                
                  <span className="inline-block bg-yellow-100 text-yellow-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                     {row.category}
                  </span>
                </div>

                {/* Qty */}
                <div className="flex-1 px-4 py-4 border-r border-slate-100">
            
                  <span className="inline-block bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                    {row.qty} kg
                  </span>
                </div>

                {/* Rate */}
                <div className="flex-1 px-4 py-4 border-r border-slate-100">
                
                  <span className="inline-block bg-green-100 text-green-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                    ₹ {row.rate} / kg
                  </span>
                </div>

                {/* Action */}
                <div className="w-40 shrink-0 px-4 py-4">
            
                  <button
                    onClick={()=>hello(row._id)}
                    
                    className="bg-red-500 hover:bg-red-600 active:scale-95 text-white text-xs font-bold px-4 py-1.5 rounded-lg transition-all duration-150 shadow-sm"
                  >
                    ✕ Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>





      <div className="bg-gradient-to-br mt-20 w-100 h-70 from-yellow-400 to-orange-500 rounded-2xl shadow-lg p-6 text-white ">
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

export default Seller_track