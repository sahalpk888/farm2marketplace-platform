import React, { useState,useRef,useEffect } from 'react'
import DeliveryRow from '../component/DeliveryRow'
import { useAppContext } from '../context/AppContext'
import socket from './User/Socket'

const HomeAdmin = () => {

   const driverId="abc123"

  const[available,setavailable]=useState(false)
  const[RideData,setRideData]=useState(null)
  const { deliveries } = useAppContext();
  const inputRef = useRef(null);
  const [location, setLocation] = useState({
      address: '',
      lat: null,
      lng: null
    });
    const autocompleteRef = useRef(null);      // <-- NEW
    const placeListenerRef = useRef(null);     // <-- NEW
  


     useEffect(() => {
      if (!driverId) return;
      
      socket.on("connect", () => {
        console.log("✅ Socket connected:", socket.id);
        socket.emit("driverOnline", { driverId });
      });

      socket.on("disconnect", () => {
        console.warn("❌ Socket disconnected");
      });

      socket.on("newRide", (data) => {
        console.log("📩 newRide received:", data);
        setRideData(data);
        
      });

      return () => {
        socket.off("connect");
        socket.off("disconnect");
        socket.off("newRide");
      
      };
       






     },[driverId])
  
 

  const handle=()=>{
    setavailable(!available)
  }

  const handleInputChange = () => {
    setLocation({
      address: '',
      lat: null,
      lng: null
    });
  };

  const doit = async () => {
    console.log("Submit clicked");
    console.log("driverId:", driverId);
    console.log("location:", location);
    

    if (!driverId || !location.lat || !location.lng) {
      console.warn("Missing driverId or location, skipping fetch");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/api/driver/updatedriver", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ driverId, ...location })
      });

      const data = await res.json();
      console.log("Response from backend:", data);

      if (RideData) {
        socket.emit("rideAccepted", {
          userId: RideData.userId,   // must come from ride request data
          driverId: driverId,
        });
        alert("✅ You confirmed the ride — user will be notified!");
      }

    } catch (err) {
      console.error("Update error:", err);
    }
  };


  useEffect(() => {
    if (!available) return;

    if (!inputRef.current) {
      console.warn("Input not ready for autocomplete");
      return;
    }

    const scriptId = "google-maps-script";

    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_API}&libraries=places`;
      script.async = true;
      script.onload = initAuto;
      document.head.appendChild(script);
    } else {
      initAuto();
    }

    function initAuto() {
      if (!window.google || !window.google.maps) return;
      if (!inputRef.current) return;

      // if autocomplete already created, do nothing (prevents duplicates)
      if (autocompleteRef.current) return;

      const options = {
        types: ["geocode"],                    // restrict to addresses
        componentRestrictions: { country: "in" } // restrict to India (optional)
      };

      autocompleteRef.current = new google.maps.places.Autocomplete(inputRef.current, options);

      // limit returned fields to reduce payload and quota
      try {
        autocompleteRef.current.setFields(["formatted_address", "geometry"]);
      } catch (e) {
        // older libs may not support setFields; ignore safely
      }

      // remove any existing listener (defensive)
      if (placeListenerRef.current) {
        placeListenerRef.current.remove();
        placeListenerRef.current = null;
      }

      // add listener and store it so we can remove later
      placeListenerRef.current = autocompleteRef.current.addListener("place_changed", () => {
        const place = autocompleteRef.current.getPlace();
        if (!place || !place.geometry) return;

        const locationData = {
          address: place.formatted_address || "",
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng(),
        };

        setLocation(locationData);

        // emit only when a place is selected (not on every keystroke)
        socket.emit("driverOnline", {
          driverId,
          lat: locationData.lat,
          lng: locationData.lng,
        });
      });
    }

    // cleanup to remove listener (keeps autocomplete instance but removes listener)
    return () => {
      if (placeListenerRef.current) {
        placeListenerRef.current.remove();
        placeListenerRef.current = null;
      }
    };
  }, [available, driverId]);




   
  return (
    <div className='w-full h-full'>
      <div className=' w-full flex justify-between   m-auto  w-48 px-20  mt-5 p-8  '>
         <div>
           
            
            {available?
           
                 <div>
                  <h1 className='text-2xl pt-5'>Enter Your Location</h1>
                    <input
                      ref={inputRef}
                      type="text"
                      placeholder="Enter your location"
                      className="w-50 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      onChange={handleInputChange}
                    />
                    <button onClick={doit} className='w-30 h-10 bg-red-500'>Submit</button> 
                  </div>
           
              :<p className='text-2xl pt-5'>You are Offline</p>}
          
         </div>
         <div className=''>
            <button className='w-30 h-20 rounded-full bg-gradient-to-b from-blue-500 to-blue-700 shadow-lg border border-blue-800 flex items-center justify-center text-white text-sm active:translate-y-1 active:shadow-sm cursor-pointer transition-all duration-150' onClick={handle}>ON/OFF</button>
         </div>
      </div>

   



      <div className='flex items-center justify-center '>
            <div className='w-100 h-60 bg-red-200'>
              {
                RideData?(
                  <>
                    <h1 className='text-center text-2xl font-bold bg-primary'>Orders</h1>
                    <p className='text-xl text-primary p-5'>Pickup: <span className='text-primary-dull'>{RideData.pickup}</span></p>
                    <p className='text-xl text-primary p-5  '>Dropout: <span className='text-primary-dull'>{RideData.dropout}</span></p>
                    

                    <div className='flex items-center justify-center'>
                      <button className='w-30 h-10 bg-red-500 text-center ' 
                        onClick={()=>{
                          socket.emit("rideAccepted", {
                            /* userId: RideData.userId, // make sure this exists in RideData */
                            userId: RideData.userId,  // must match what the user emitted
                            driverId: driverId
                          });
                          setActiver(true)
                          setShowFinalForm(true);
                          setdisappear(false)
                          
                          /* alert("✅ Ride accepted — user will be notified!"); */
                      }}>Submit</button>
                    </div>
                  
                  </>
                ):(
                  <p>No Content</p>
                )
              }
            </div>
          </div>
    </div>
  )
}

export default HomeAdmin








