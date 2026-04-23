import axios from 'axios'
import React, { useState, useEffect } from 'react'
import socket from './../User/Socket'






const Seller_order = () => {
  const [orders, setOrders] = useState()
  const[accept,setAccept]=useState(false)
  const [distancetext, setDistanceText] = useState()
  const [durationtext, setDurationText] = useState()
  const [newIds, setNewIds] = useState(new Set()) //it give bg-color when we click accept or calcel

  useEffect(()=>{

    const fetch= async()=>{
          try{
              const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/seller/sellerfinal`,{
                      withCredentials: true
                    });

              console.log(res)
              setOrders(res.data)


            }catch(err){
              console.log(err)
            }
    }

    fetch()

  },[])

 

 


      
          const [loading, setLoading] = useState(false);

          


  

  const handleAccept = async(id) =>{
   try{
       //setOrders(prev => prev.map(o => o._id === id ? { ...o, status: "ACCEPTED" } : o));  //for bg-green after clicking accept butoon
      
       const res=await axios.put(`${import.meta.env.VITE_API_URL}/api/seller/selleraccept/${id}`,{},{
                      withCredentials: true
          });


          if(res.data.success){

            //how does it know which ordr pickup address?because in backened when we pass above api ,using that id we return the specific product details as "values" in return.json.

              //console.log(res.data.value.pickup);

              const sahal=res.data.value   // "value" is comming from backened when it is sucess:true


              const [lng, lat] = sahal.pickup.coordinates;
              const [doplng, droplat] = sahal.dropout.coordinates;



                            socket.emit("ridePass",{

                        
                              orderId:sahal.orderId,
                          
                            




                            }) 
                            setOrders(prev => prev.filter(o => o._id !== id))  //when clicked remve from page
                            





               
         

              


            

             


          }

         /*  userId:userDetails._id,
              pickup,
              dropout,
              pickupLat: pickupCoords.lat,
              pickupLng: pickupCoords.lng,
              dropoutLat: dropoutCoords.lat,
              dropoutLng: dropoutCoords.lng,
              distanceText,
              durationText,
              orderId,
              weightvalue      */




   }catch(err){

    console.log(err)

   }
  }




  const handleCancel =async (id) =>{
    try {
        await axios.put(`${import.meta.env.VITE_API_URL}/api/seller/sellercancel/${id}`, {}, {
          withCredentials: true
        });

    
    //setOrders(prev => prev.map(o => o._id === id ? { ...o, status: "CANCELLED" } : o))
      setOrders(prev => prev.filter(o => o._id !== id))  // ✅ remove from list

  } catch (err) {
    console.log(err);
  }
  }
    



  const pending = orders?.filter(o => o.status === "ACTIVE").length || 0

  return (
    <div className="min-h-screen bg-slate-50 p-6 w-full">

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            🛒 Seller Dashboard
          </h1>
          <p className="text-slate-500 text-sm mt-1">Incoming orders — live feed</p>
        </div>
        <div className="flex items-center gap-3">
          {pending > 0 && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-300 rounded-xl px-4 py-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping inline-block" />
              <span className="text-amber-800 font-bold text-sm">{pending} Pending</span>
            </div>
          )}
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-600 font-semibold">
            Total: <span className="text-slate-900">{orders?.length}</span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white  rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        {/* Header Row */}
        <div className="flex bg-slate-900 text-slate-400 text-xs font-bold uppercase tracking-widest">
          <div className="w-32 shrink-0 px-3 py-3 border-r border-slate-700">Order ID</div>
          <div className="w-16 shrink-0 px-3 py-3 border-r border-slate-700">Time</div>
          <div className="w-24 shrink-0 px-3 py-3 border-r border-slate-700">Category</div>
          <div className="w-20 shrink-0 px-3 py-3 border-r border-slate-700">Item</div>
          <div className="w-14 shrink-0 px-3 py-3 border-r border-slate-700">Qty</div>
          <div className="flex-1 px-3 py-3 border-r border-slate-700">Location</div>
          <div className="w-44 shrink-0 px-3 py-3">Action</div>
        </div>

        {/* Order Rows */}
        <div className="max-h-108 overflow-y-auto">


          
          { orders?.filter(o => o.status == "PLACED" ).map(order => {
                const isNew = newIds.has(order.id)
                const rowBg = order.status === "accepted"
                  ? "bg-green-50 border-l-4 border-green-500"
                  : order.status === "cancelled"
                  ? "bg-red-50 border-l-4 border-red-400"
                  : isNew
                  ? "bg-amber-50 border-l-4 border-amber-400"
                  : "bg-white border-l-4 border-orange-300" 



                const time = new Date(order.createdAt).toLocaleTimeString('en-GB', {
                  hour: '2-digit',
                  minute: '2-digit'
                });




                  return (
                    <div
                      key={order._id}
                      className={`flex items-center text-sm border-b border-slate-100 transition-all duration-500 ${rowBg}`}
                    >
                      <div className="w-32 shrink-0 px-3 py-3 border-r border-slate-100">

                        <p className="font-bold text-slate-800 text-xs">{order.orderId}</p>
                      </div>
                      <div className="w-16 shrink-0 px-3 py-3 border-r border-slate-100">
                    
                        <p className="text-slate-500 text-xs">{time}</p>
                      </div>
                      <div className="w-24 shrink-0 px-3 py-3 border-r border-slate-100">
                      
                        <span className="inline-block bg-yellow-100 text-yellow-800 text-xs font-semibold px-2 py-0.5 rounded-full">
                          {order.category}
                        </span>
                      </div>
                      <div className="w-20 shrink-0 px-3 py-3 border-r border-slate-100">
                      
                        <p className="font-semibold text-slate-800 text-xs">{order.item}</p>
                      </div>
                      <div className="w-14 shrink-0 px-3 py-3 border-r border-slate-100">
                        
                        <span className="inline-block bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded-full text-xs">
                          ×{order.weight}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0 px-3 py-3 border-r border-slate-100">
                      
                        <p className="text-slate-500 text-xs truncate">📍 {order.dropout.address}</p>
                      </div>
                      <div className="w-44 shrink-0 px-3 py-3">
                      
                      
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleAccept(order._id)}
                              className="bg-green-500 hover:bg-green-600 active:scale-95 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-all"
                            >
                              ✓ Accept
                            </button>
                        
                              <button
                                  onClick={() => handleCancel(order._id)}
                                  className="bg-red-500 hover:bg-red-600 active:scale-95 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-all"
                                >
                                  ✕ Cancel
                                </button>
                            </div>
                            

                            
                        
                      
                      </div>
                    </div>
                  )
                })
          }
        </div>
      </div>

      
    </div>
  )
}

export default Seller_order