import React from 'react'
/* import { io } from "socket.io-client"; */
import { useParams } from "react-router-dom";
import { useEffect, useRef,useState} from 'react';
import { GoogleMap, Marker, DirectionsRenderer } from "@react-google-maps/api";
import socket from './Socket';

/* const socket = io("http://localhost:4000"); */




const TestDriver = () => {



  const{driverId}=useParams()
   /* const{id}=useParams() */ 

   

  /* --------------------------------------------------------------------------------------------- */



   const containerStyle = {
    width: "100%",
    height: "400px", // or "100vh" if you want full screen
  };



  const inputRef = useRef(null);
   const [location, setLocation] = useState({
    address: '',
    lat: null,
    lng: null
  });
  const [loc,setloc]=useState(null)
  const[RideData,setRideData]=useState(null)
  const[Activer,setActiver]=useState(false)
  const [showFinalForm, setShowFinalForm] = useState(false);
  const [route, setRoute] = useState(null);
  const [dropRoute, setDropRoute] = useState(null);
  const [pickOtp,setpickupOtp]=useState(["","","",""])
  const otpref=useRef([])
  const[resulted,setresulted]=useState(null)
  const[disappear,setdisappear]=useState(true)
  const[overPickup,setoverpickup]=useState(false)
  const [isStateLoaded, setIsStateLoaded] = useState(false);   //for reload the newride

/* XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXx */
  

useEffect(()=>{

  const loadstate=async()=>{
    if(!driverId) return;

    try{
      const statekey=`driver-state-${driverId}`;
      const result=  localStorage.getItem(statekey) 
      if (result) {
        const savedState = JSON.parse(result);
        if (savedState.location) setLocation(savedState.location);
        if (savedState.RideData) setRideData(savedState.RideData);
        if (savedState.Activer !== undefined) setActiver(savedState.Activer);
        if (savedState.showFinalForm !== undefined)
          setShowFinalForm(savedState.showFinalForm);
        if (savedState.disappear !== undefined)
          setdisappear(savedState.disappear);
        if (savedState.overPickup !== undefined)
          setoverpickup(savedState.overPickup);
        if (savedState.pickOtp !== undefined)
          setpickupOtp(savedState.pickOtp);


        

        console.log("✅ State restored from storage");
      }

    }catch(error){
       console.log("No previous state found:", error);

    }
    
  setIsStateLoaded(true);

  }

  loadstate();

},[driverId]);

useEffect(()=>{

  const savestate=async()=>{
    if (!driverId) return;

    try{

      const statekey=`driver-state-${driverId}`;

      const statetosave={
        location,
        RideData,
        Activer,
        showFinalForm,
        pickOtp,
        disappear,
        overPickup

      };

      localStorage.setItem(statekey,JSON.stringify(statetosave));
      console.log("💾 State saved");

    }catch(error){
      console.error("Error saving state:", error);

    }


  }

  savestate();

},[driverId,location,RideData,Activer,showFinalForm,pickOtp,disappear,overPickup])




/* 
             ^
             |
             |
             |
1. Page loads
2. Load saved data: RideData = {...saved ride...} ✅
3. Set isStateLoaded = true
4. Socket connects AFTER state is loaded
5. Save state runs: RideData = {...saved ride...} ✅ (preserved!)
*/

/* XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX */

  useEffect(() => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_API}&libraries=places`;
    script.async = true;
    script.onload = () => {
      const autocomplete = new window.google.maps.places.Autocomplete(inputRef.current);
      
      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        console.log('Selected place:', place);

        if (place.geometry) {
            const locationData = {
            address: place.formatted_address,
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng()
            };

            setLocation(locationData);
            console.log('Selected place:', locationData);

            // ✅ Emit the driver's online status and location to backend
            socket.emit("driverOnline", {
                driverId,
                lat: locationData.lat,
                lng: locationData.lng
            });
        }
        });
      
    };
    document.head.appendChild(script);
  }, [driverId]);

  const handleInputChange = () => {
    setLocation({
      address: '',
      lat: null,
      lng: null
    });
  };

  /* --------------------------------------------------------------------- */

   
    

    useEffect(() => {
  /*   // Mark driver online
    socket.emit("driverOnline", { driverId: driverId });

    // Listen for new rides
    socket.on("newRide", (data) => {
      alert(`🚖 New ride request: `);
    });

    // Cleanup listener on unmount
    return () => socket.off("newRide"); */
    if (!driverId) return;

  // Make sure we only emit when socket is connected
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
      
      
      /* alert(`🚖 New ride request:\nPickup: ${data.pickup}\nLat: ${data.lat}\nLng: ${data.lng}`); */
      /* alert(`🚖 New ride request:\nPickup:`); */     /////////////////////////////////////////////////////////////////////
    });
/* ---------------------------------------------------------------------------------------------------------------------------------------------------- */
    socket.on("otpVerificationResult", ({ success, message }) => {
      if (success) {
        alert("✅ " + message);
        setoverpickup(true)
        
      } else {
        alert("❌ " + message);
      }
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("newRide");
      socket.off("otpVerificationResult");
    };
  }, [driverId,isStateLoaded]);
  

   /* const doit=async()=>{
    try{
      const res=await fetch("http://localhost:4000/api/driver/updatedriver",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({driverId,...location})
      })
      const data = await res.json();
      if (data.success) {
       
        console.log("Updated driver:");
      }else {
       console.log("Update failed: " + (data.message || "unknown"));
      }
    }
    catch (err) {
      console.error("Update error:", err);
      
    }


  }  */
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

////////////////////////////////////////////////////////////////////////////////////////////////////////////////



  const isReady=location.lat &&location.lng && RideData?.pickupLat && RideData?.pickupLng;

  if(RideData){
    console.log("WElcome : __________________: ",RideData)
  }
  else{
    console.log("BADDDDDDD LUVKKKKKKKKKKKK")
  }


 useEffect(() => {
  if (!location.lat || !location.lng || !RideData?.pickupLat) return;

  const directionsService = new window.google.maps.DirectionsService();

  directionsService.route(
    {
      origin: { lat: location.lat, lng: location.lng },
      destination: { lat: RideData.pickupLat, lng: RideData.pickupLng },
      travelMode: "DRIVING",
    },
    (result, status) => {
      if (status === "OK") {
        setRoute(result);
      }
    }
  );
}, [location, RideData]);

useEffect(() => {
  if (!RideData?.pickupLat || !RideData?.dropoutLat) return;

  const directionsService = new window.google.maps.DirectionsService();

  directionsService.route(
    {
      origin: { lat: RideData.pickupLat, lng: RideData.pickupLng },
      destination: { lat: RideData.dropoutLat, lng: RideData.dropoutLng },
      travelMode: "DRIVING",
    },
    (result, status) => {
      if (status === "OK") {
        setDropRoute(result);
      }
    }
  );
}, [RideData]);

const shalu = async () => {
  if (location.lat && location.lng && RideData?.pickupLat) {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${location.lat},${location.lng}&destination=${RideData.pickupLat},${RideData.pickupLng}&travelmode=driving`;

    window.open(url, "_blank"); // opens Google Maps in new tab
  }

}
const sahal = async () => {
  if (location.lat && location.lng && RideData?.pickupLat) {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${RideData.pickupLat},${RideData.pickupLng}&destination=${RideData.dropoutLat},${RideData.dropoutLng}&travelmode=driving`;

    window.open(url, "_blank"); // opens Google Maps in new tab
  }

}


const handleChange=(e,index)=>{
   const digit = e.target.value.replace(/\D/g, "").slice(0, 1);
   const newotp=[...pickOtp]
   newotp[index]=digit;
   setpickupOtp(newotp)

   if (digit && index < 3) {
      otpref.current[index + 1].focus();
    }

}
const handleSubmit = () => {
    const code = pickOtp.join("");
    if (code.length === 4){ alert("Success! OTP = " + code);
    }
    else {alert("Enter all 4 digits");}
     console.log("Submitting OTP:", code);
    socket.emit("verifypickup", {
      userId: RideData.userId,
      otp:code
    });

};

const clearState = async () => {
  try {
    localStorage.removeItem(`driver-state-${driverId}`);
    window.location.reload();  //refresh page
  } catch (error) {
    console.error('Error clearing state:', error);
  }
};





/* //////////////////////////////////////////////////////////////////////////////////////////////////////////////// */


  return (
    <div style={{ padding: "20px" }}>
        {
          !Activer &&(
               <div>
                    <h2>Driver Dashboard</h2>
                  <p>Driver {driverId} is online ✅</p>

                  

                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="Enter your location"
                    className="w-50 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    onChange={handleInputChange}
                  />
                  <button onClick={doit} className='w-30 h-10 bg-red-500'>Submit</button> 
                </div>

               
              

          )
        }

        {/* ------------------------------- */}
        {showFinalForm && RideData && (
          <div className="p-5 bg-gray-100 rounded-lg mt-5 mb-5 shadow ">
            <h2 className="text-2xl font-bold mb-4 text-center">Ride Details</h2>

            <div className='flex justify-evenly'>
                  <div>
                  <p className="text-xl mb-2 text-primary">Driver ID :  <span className=' p-2 bg-green-500 text-white rounded'>{driverId}</span></p>
                  <p className="text-xl mb-2 text-primary mt-5">Pickup : <span className='p-2 bg-green-500 text-white rounded'>{RideData.pickup}</span></p>
                  <p className="text-xl mb-2 text-primary mt-5">Dropout : <span className='p-2 bg-green-500 text-white rounded'>{RideData.dropout}</span></p>
                </div>
                <div>
                  <p className="text-xl mb-2 text-primary">Distance : <span className='p-2 bg-green-500 text-white rounded'>{RideData.bestRoute.distanceText} </span></p>
                  <p className="text-xl mb-2 text-primary mt-5">Duration : <span className='p-2 bg-green-500 text-white rounded'>{RideData.bestRoute.durationText}</span> </p>
                  <button  onClick={clearState} className='p-2 bg-green-500 text-white rounded'>Reset</button>
                </div>
            </div>

            

            
          </div>
        )}



        {/* ---------------------------------- */}

      {
        !Activer && (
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
        )
      }
      {
        isReady && disappear?(
          <GoogleMap
          mapContainerStyle={containerStyle}
          center={{ lat: location.lat, lng: location.lng }}
          zoom={14}
          options={{
            gestureHandling: "none",
            zoomControl: false,
            disableDefaultUI: true,
            draggable: false,
            keyboardShortcuts: false,

            styles: [
              { featureType: "poi", stylers: [{ visibility: "off" }] },
              { featureType: "transit", stylers: [{ visibility: "off" }] },
              { featureType: "road", elementType: "labels", stylers: [{ visibility: "off" }] }
            ]
          }}
        >
            
            {/* Driver Marker */}
          <Marker position={{ lat: location.lat, lng: location.lng }} label="P" />

          {/* Pickup Marker */}
          <Marker position={{ lat: RideData.pickupLat, lng: RideData.pickupLng }} label="D" />

            {/*  Dropout MArker */}
          <Marker position={{ lat: RideData.dropoutLat, lng: RideData.dropoutLng }} label="D" />


          {route && (
              <DirectionsRenderer
                directions={route}
                options={{
                  polylineOptions: {
                    strokeColor: "#0000FF",
                    strokeWeight: 5,
                  }
                }}
              />
          )}

          {dropRoute && (
            <DirectionsRenderer
              directions={dropRoute}
              options={{
                suppressMarkers: true,   // important (so Google doesn’t add extra markers)
                polylineOptions: {
                  strokeColor: "green",
                  strokeWeight: 5
                }
              }}
            />
          )}



        </GoogleMap>

        



        ):(
          !disappear && !overPickup?(
            <div className='flex pt-10 justify-center  h-50'>
                <button className='p-2 bg-green-500 text-white rounded' onClick={shalu}>Click to Redirect to Pickup Location</button>
                
            </div>

          ):(
            !disappear && overPickup?(
              <div className='flex pt-10 justify-center  h-50'>
                <button className='p-2 bg-blue-500 text-white rounded' onClick={sahal}>Click to Redirect to Dropout Location</button>
                
            </div>

            ):(
              <p>Loading.....</p>
            )
          )
            
        )
      }


      {
        showFinalForm && (
          <div className='w-full h-50 '>
              <h1 className='pt-10 text-2xl font-bold'>Location</h1>

              <div className='flex pt-10'>
                  <p className='p-2'>Otp at Pickup : </p>
                  <button className='p-2 bg-green-500 text-white rounded' onClick={() => {
                      console.log("Driver click: RideData =", RideData);
                      const targetUser = RideData?.userId;
                      console.log("Driver sending OTP for userId:", targetUser);
                      socket.emit("sendPickupOTP", { userId: targetUser });
                  }}>Send OTP</button>
                  {
                    pickOtp.map((value,index)=>(
                      <input
                        key={index}
                        ref={(el)=>(otpref.current[index]=el)}
                        value={value}
                        onChange={(e)=>handleChange(e,index)}
                         maxLength={1}
                        inputMode="numeric"
                        className="w-12 h-12 text-center text-xl border rounded-md"
    
                      
                      />

                    ))
                  }
                  <button 
                      onClick={handleSubmit}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md"
                      disabled={overPickup}
                    >
                      Submit
                  </button>
              </div>
              <div className='flex pt-10'>
                  <p className='p-2'>Otp at Dropout : </p>
                  <button className='p-2 bg-green-500 text-white rounded'>Send OTP</button>
              </div>
              


          </div>
        )
      }

    </div>
  )
}

export default TestDriver