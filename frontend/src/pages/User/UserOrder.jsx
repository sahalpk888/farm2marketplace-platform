import React, { useRef, useState } from 'react'
import {io} from "socket.io-client"
import { useEffect } from 'react'
import socket from "./Socket";
import { useAppContext } from '../../context/AppContext';
import axios from 'axios';


const UserOrder = () => {

  const [selectedItem, setSelectedItem] = useState(''); // store the selected value
  const [weightvalue,setWeightvalue]=useState('')
  const { navigate,setorderdetails,userDetails,orderdetails } = useAppContext()

  const items=[{path:"Vegetable"},{path:"Fruits"},{path:"ELectronics"},{path:"Clothes"},{path:"Construction & Building Materials"},{path:"Industrial Goods"}]


    const [pickup, setPickup] = useState("");
      const [dropout, setDropout] = useState("");
      const [pickupCoords, setPickupCoords] = useState(null);
      const [dropoutCoords, setDropoutCoords] = useState(null);
      const [distanceText, setDistanceText] = useState("");
      const [durationText, setDurationText] = useState("");
      const [loading, setLoading] = useState(false);
    
      const inputRef = useRef(null);
      const dropoutRef = useRef(null);
      const pickupAutocompleteRef = useRef(null);
      const dropoutAutocompleteRef = useRef(null);
      const directionsServiceRef = useRef(null);
      
      // 🔥 SESSION TOKENS - This is the KEY optimization!
      const pickupSessionTokenRef = useRef(null);
      const dropoutSessionTokenRef = useRef(null);
      const orderRef = useRef(null);  //we are using tbis for store the order ,it will imdediate update not like usestate,so no null error



   
   
  const handleSelectChange = (e) => {
    setSelectedItem(e.target.value);
    console.log('Selected item:', e.target.value); // log it or use it
  };

  const weightchangefunction=(e)=>{
    setWeightvalue(e.target.value)
  }


  /* _________________________________________________________________________________________________ */

console.log("👤 userDetails from context:", userDetails);

  


  // Socket event listeners - FIXED VERSION
  useEffect(() => {


    const handleRideConfirmed = async (data) => {
      if (!orderRef.current) {
        console.error("❌ orderRef is null");
        return;
      }

      alert(data.message);

      setorderdetails((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          driverId: data.driverId,
          drivername: data.drivername,
          numberplate: data.numberplate,
          status: "ACTIVE",
        };
      });

      try {
        await axios.post(`${import.meta.env.VITE_API_URL}/api/order`, {
          orderId: orderRef.current.orderId,
          selectedItem: orderRef.current.selectedItem,
          weightvalue: orderRef.current.weightvalue,
          pickup: orderRef.current.pickup,
          dropout: orderRef.current.dropout,
          distanceText: orderRef.current.distanceText,
          durationText: orderRef.current.durationText,
          driverId: data.driverId,
          drivername: data.drivername,
          numberplate: data.numberplate,
        }, {
          withCredentials: true,
        });
        console.log("✅ Active order saved to DB");
      } catch (err) {
        console.error("❌ Failed to save active order", err);
      }
    };

  /*   const handleOtp = (data) => {
      console.log("🔔 OTP EVENT RECEIVED:", data);
      console.log("🔔 OTP VALUE:", data.otp);
      alert("Your OTP is: " + data.otp);
    }; */

    const handleRideStatus = (data) => {
      console.log("🔔 RIDE STATUS:", data);
      alert(data.message);
    };

    const handleRideError = (data) => {
      console.log("❌ RIDE ERROR:", data);
      alert(data.message);
    };

    const handlePickupConfirmed = (data) => {
      console.log("✅ PICKUP CONFIRMED:", data);
      alert("🎉 " + data.message);
    };

    const handleDropoutConfirmed = (data) => {
      console.log("✅ DROPOUT CONFIRMED:", data);
      alert("🎉 " + data.message);
    };

    // Register all event listeners
    socket.on("rideConfirmed", handleRideConfirmed);
    socket.on("rideStatus", handleRideStatus);
    socket.on("rideerror", handleRideError);
    //socket.on("pickupOtpGenerate", handleOtp);
    socket.on("pickupConfirmed", handlePickupConfirmed);
    socket.on("DropoutConfirmed", handleDropoutConfirmed);

    // Cleanup
    return () => {
      socket.off("rideConfirmed", handleRideConfirmed);
      socket.off("rideStatus", handleRideStatus);
      socket.off("rideerror", handleRideError);
      //socket.off("pickupOtpGenerate", handleOtp);
      socket.off("pickupConfirmed", handlePickupConfirmed);
      socket.off("DropoutConfirmed", handleDropoutConfirmed);
    };
  }, []); // Empty array is fine since we're using refs

/*     // Socket setup
  useEffect(() => {
  if (!userDetails?._id) return;

  const userId = userDetails._id;

  const registerUser = () => {
    socket.emit("UserOnline", { userId });
    console.log("✅ UserOnline emitted for:", userId);
  };

  if (socket.connected) registerUser();
  socket.on("connect", registerUser);

  socket.on("rideConfirmed", async(data) => {
    alert(data.message);
    setorderdetails((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        driverId: data.driverId,
        drivername: data.drivername,
        numberplate: data.numberplate,
        status: "ACTIVE",
      };
    });


    try{
      await axios.post("http://localhost:4000/api/order",{
        userId: userDetails._id,
       orderId: orderRef.current.id,
      selectedItem: orderRef.current.selectedItem,
      weightvalue: orderRef.current.weightvalue,
      pickup: orderRef.current.pickup,
      dropout: orderRef.current.dropout,
      distanceText: orderRef.current.distanceText,
      durationText: orderRef.current.durationText,
      driverId: data.driverId,
      drivername: data.drivername,
      numberplate: data.numberplate,
     
      })
       console.log("✅ Active order saved to DB");
    }
    catch(err){
       console.error("❌ Failed to save active order", err);
    }


  });

      // 🔔 Status updates (NO DB SAVE)
    socket.on("rideStatus", ({ message }) => {
      alert(message);
    });

    // ❌ Error updates (NO DB SAVE)
    socket.on("rideerror", ({ message }) => {
      alert(message);
    });


  socket.on("pickupOtpGenerate", ({ otp }) => {
    console.log("🔔 OTP EVENT RECEIVED:", otp); // ✅ Add this
    alert("Your OTP is: " + otp);
  });

  socket.on("pickupConfirmed", ({ message }) => {
    alert("🎉 " + message);
  });

  socket.on("DropoutConfirmed", ({ message }) => {
    alert("🎉 " + message);
  });

  return () => {
    socket.off("connect", registerUser);
    socket.off("rideConfirmed");
    socket.off("rideStatus");
    socket.off("rideerror");
    socket.off("pickupOtpGenerate"); // ✅ ADD THIS
    socket.off("pickupConfirmed");
    socket.off("DropoutConfirmed"); // ✅ ADD THIS TOO
  };
}, []);

 */


  // Load Google Maps API and initialize autocomplete
  useEffect(() => {
    const scriptId = "google-maps-script";

    function initServices() {
      if (!window.google) return;

      // Initialize Directions Service
      if (!directionsServiceRef.current) {
        directionsServiceRef.current = new window.google.maps.DirectionsService();
      }

      // 🔥 PICKUP AUTOCOMPLETE with SESSION TOKEN
      if (!pickupAutocompleteRef.current && inputRef.current) {
        // Create session token - groups all requests until selection
        pickupSessionTokenRef.current = new window.google.maps.places.AutocompleteSessionToken();
        
        const ac = new window.google.maps.places.Autocomplete(inputRef.current, {
          types: ["geocode"],
          componentRestrictions: { country: "in" },
          sessionToken: pickupSessionTokenRef.current, // 🔥 KEY ADDITION!
        });

        ac.addListener("place_changed", () => {
          const place = ac.getPlace();
          if (!place.geometry) return;

          const coords = {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          };

          setPickup(place.formatted_address || place.name);
          setPickupCoords(coords);
          
          // 🔥 Create NEW session token for next search
          pickupSessionTokenRef.current = new window.google.maps.places.AutocompleteSessionToken();
        });

        pickupAutocompleteRef.current = ac;
      }

      // 🔥 DROPOUT AUTOCOMPLETE with SESSION TOKEN
      if (!dropoutAutocompleteRef.current && dropoutRef.current) {
        dropoutSessionTokenRef.current = new window.google.maps.places.AutocompleteSessionToken();
        
        const ac = new window.google.maps.places.Autocomplete(dropoutRef.current, {
          types: ["geocode"],
          componentRestrictions: { country: "in" },
          sessionToken: dropoutSessionTokenRef.current, // 🔥 KEY ADDITION!
        });

        ac.addListener("place_changed", () => {
          const place = ac.getPlace();
          if (!place.geometry) return;

          const coords = {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          };

          setDropout(place.formatted_address || place.name);
          setDropoutCoords(coords);
          
          // 🔥 Create NEW session token for next search
          dropoutSessionTokenRef.current = new window.google.maps.places.AutocompleteSessionToken();
        });

        dropoutAutocompleteRef.current = ac;
      }
    }

    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_API}&libraries=places`;
      script.async = true;
      script.onload = initServices;
      document.head.appendChild(script);
    } else {
      initServices();
    }
  }, []);

  // Fetch route info DIRECTLY from Google
  const fetchRouteInfo = (origin, destination) => {
    if (!directionsServiceRef.current) {
      console.error("DirectionsService not initialized");
      return;
    }

    setLoading(true);

    directionsServiceRef.current.route(
      {
        origin: new window.google.maps.LatLng(origin.lat, origin.lng),
        destination: new window.google.maps.LatLng(destination.lat, destination.lng),
        travelMode: window.google.maps.TravelMode.DRIVING,
        region: "IN",
      },
      (result, status) => {
        setLoading(false);

        if (status === window.google.maps.DirectionsStatus.OK && result.routes) {
          const leg = result.routes[0].legs[0];
          setDistanceText(leg.distance.text);
          setDurationText(leg.duration.text);
          console.log("✅ Route calculated:", leg.distance.text, leg.duration.text);
        } else {
          console.error("Directions request failed:", status);
          alert("Failed to calculate route. Please try again.");
        }
      }
    );
  };

  // Trigger route calculation with 500ms debounce
  useEffect(() => {
    if (!pickupCoords || !dropoutCoords) return;

    const timer = setTimeout(() => {
      fetchRouteInfo(pickupCoords, dropoutCoords);
    }, 500);

    return () => clearTimeout(timer);
  }, [pickupCoords, dropoutCoords]);

  /* ___________________________________________________________________________________________________ */

  // Send ride request
  const sendRequest = () => {
    

    if (!pickup || !dropout || !pickupCoords || !dropoutCoords) {
      alert("Please select both pickup and destination");
      return;
    }

    if (!distanceText || !durationText) {
      alert("Calculating route... Please wait.");
      return;
    }
    const orderId=`ORD${Date.now()}${Math.floor(Math.random() * 1000)}`

    const order = {
    orderId: orderId,
    selectedItem,
    weightvalue,
    userId: userDetails._id,
    pickup,
    dropout,
    distanceText,
    durationText,

  };

    //setOrderId(orderId)

    orderRef.current=order

    setorderdetails(order)
    
    socket.emit("rideRequest", {
      userId:userDetails._id,
      pickup,
      dropout,
      pickupLat: pickupCoords.lat,
      pickupLng: pickupCoords.lng,
      dropoutLat: dropoutCoords.lat,
      dropoutLng: dropoutCoords.lng,
      distanceText,
      durationText,
      orderId,
      weightvalue

    });

    alert(`✅ Ride request sent!\n${pickup} → ${dropout}\n${distanceText}, ${durationText}`);
     
  };

 


 /*  // Send ride request
  const sendRequest = () => {
    const userId = sessionStorage.getItem("userId");

    if (!pickup || !dropout || !pickupCoords || !dropoutCoords) {
      alert("Please select both pickup and destination");
      return;
    }

    if (!distanceText || !durationText) {
      alert("Calculating route... Please wait.");
      return;
    }

    socket.emit("rideRequest", {
      selectedItem,
      weightvalue,
      userId,
      pickup,
      dropout,
      pickupLat: pickupCoords.lat,
      pickupLng: pickupCoords.lng,
      dropoutLat: dropoutCoords.lat,
      dropoutLng: dropoutCoords.lng,
      distanceText,
      durationText,
    });

    alert(`✅ Ride request sent!\n${pickup} → ${dropout}\n${distanceText}, ${durationText}`);

    navigate("/user/order")

    const order={
      id: Date.now().toString(), // or server id if available 
      selectedItem, 
      weightvalue, 
      userId, 
      pickup, 
      dropout, 
      distanceText, 
      durationText,
    }
    setorderdetails(order)
  };
 */
  return (
    <div className='w-full min-h-screen flex flex-col '>
      <h1 className='text-3xl mt-6 flex justify-center place-content-center'>Send Your Package Faster !</h1>
      <div  className='flex justify-evenly mt-10'>
        <div className=' flex flex-col gap-y-10'>
          <div className=''>
            <h2 className='text-2xl text-primary-dull'>Items</h2>
            <select className='border p-2' onChange={handleSelectChange}>
              <option value="" >Select Category</option>
              {items.map((item)=>(
                <option value={item.path}>{item.path}</option>
              ))} 
              
            </select>
          </div>
          {/* ****************** */}
          <div className="mb-4">
            <label className="block mb-2 font-medium">Pickup Location</label>
            <input
              ref={inputRef}
              type="text"
              placeholder="Enter pickup location"
              className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* **********************88 */}
          <div className='flex gap-10'>
            <div>
              <h1 className='text-2xl text-primary-dull'>weight</h1>
              <input className='border  p-2 w-30' placeholder='Enter weight' onChange={weightchangefunction}/>
            </div>
            <div>
              <h1 className='text-2xl text-primary-dull'>conversion</h1>
             {/*  <input className='border  p-2 w-30'  placeholder='kg/g' /> */}
              <select className='border  p-2 w-30'>
                <option>Ton</option>
                <option>g</option>
                <option>dozen</option>
              </select>

            </div>
          </div>
            {/* ************ */}
            {/* Dropout Location */}
          <div className="mb-4">
            <label className="block mb-2 font-medium">Drop Location</label>
            <input
              ref={dropoutRef}
              type="text"
              placeholder="Enter drop location"
              className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
            <button
              onClick={sendRequest}
              disabled={loading || !distanceText}
              className={`w-full px-6 py-3 text-white rounded-lg font-medium text-lg transition-colors ${
                loading || !distanceText
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 cursor-pointer"
              }`}
            >
              {loading ? "Calculating..." : "Send Ride Request"}
            </button>
        </div>
        <div className='w-1/4 '>
          
          {/* Route Information */}
        {distanceText && durationText && (
          <div className="mb-4  p-4 bg-green-50 border-2 border-green-500 rounded-lg h-150 ">
            <h3 className="font-bold text-green-800 mb-2 text-2xl mt-5">✓ Route Details</h3>
            <p className="mb-1 mt-5">
              <strong>Distance:</strong> <span className='p-2 bg-green-500 text-white rounded'>{distanceText}</span>
            </p>
            <p className='mt-5'>
              <strong>Duration:</strong> <span className='p-2  bg-green-500 text-white rounded'>{durationText}</span>
            </p>

            <p className='text-2xl text-center font-bold mt-5'>Payment</p>
          </div>
        )}
        </div>
      </div>
      
    </div>
  )
}

export default UserOrder