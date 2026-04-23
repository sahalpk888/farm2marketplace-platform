import React from 'react'
import { useEffect } from 'react'
import { useState } from 'react'
import { useRef } from 'react'
import axios from 'axios'  // ADD THIS IMPORT
import socket from './Socket';
import polyline from "@mapbox/polyline";

const TestUser = () => {

    const[pickup,setPickup]=useState("")
    const[dropout,setDropout]=useState("")
    
    // ADD THESE STATE VARIABLES
    const [pickupCoords, setPickupCoords] = useState(null);
    const [dropoutCoords, setDropoutCoords] = useState(null);
    const [bestRoute, setBestRoute] = useState(null);
    const [allRoutes, setAllRoutes] = useState([]);
    const [loading, setLoading] = useState(false);

    const inputRef = useRef(null);
    const dropoutRef = useRef(null);  // ADD THIS REF

    const pickupAutocompleteRef = useRef(null);
    const dropoutAutocompleteRef = useRef(null);

    /* useEffect(()=>{
        socket.on("rideConfirmed", (data) => {
            alert(data.message);
        });
        return () => socket.off("newRide");
    },[]) */
/* ----------------------------------------------------------------------------------------------------------- */
   /*  useEffect(() => {
      //const userId = "user1"; // or get from your auth/login system
       //let userId = localStorage.getItem("userId");
      let userId = sessionStorage.getItem("userId");
      if (!userId) {
        userId = "user" + Math.floor(10000 + Math.random() * 90000);
        //localStorage.setItem("userId", userId);
        sessionStorage.setItem("userId", userId);
        
      }  
     //localStorage.removeItem("userId");
      socket.emit("UserOnline", { userId });
      console.log("✅ UserOnline emitted for:", userId);

      socket.on("rideConfirmed", (data) => {
        alert(data.message); // ✅ This will now fire when driver accepts
      });


      socket.on("pickupOtpGenerate", ({ otp }) => {
        alert("Your OTP is: " + otp);
        console.log("🟡 [USER] pickupOtpGenerate received:", otp);
      });

      return () => socket.off("rideConfirmed");
    }, []); */


    useEffect(() => {
      let userId = sessionStorage.getItem("userId");
      if (!userId) {
        userId = "user" + Math.floor(10000 + Math.random() * 90000);
        sessionStorage.setItem("userId", userId);
      }

      // ✅ Register user when socket connects
      const registerUser = () => {
        socket.emit("UserOnline", { userId });
        console.log("✅ UserOnline emitted for:", userId);
      };

      // ✅ Register immediately if already connected
      if (socket.connected) {
        registerUser();
      }

      // ✅ Re-register on reconnection
      socket.on("connect", registerUser);

      socket.on("rideConfirmed", (data) => {
        alert(data.message);
      });

      socket.on("pickupOtpGenerate", ({ otp }) => {
        alert("Your OTP is: " + otp);
        console.log("🟡 [USER] pickupOtpGenerate received:", otp);
      });

      socket.on("pickupConfirmed", ({ message }) => {
        alert("🎉 " + message);
        console.log("✅ Pickup confirmed!");
      });

      return () => {
        socket.off("connect", registerUser);
        socket.off("rideConfirmed");
        socket.off("pickupOtpGenerate");
        socket.off("pickupConfirmed");
      };
    }, []);

/* -------------------------------------------------------------------------------------------------- */
    

    // FIXED fetchRoutes function (was fetchBestRoute in useEffect)
    const fetchBestRoute = async (origin, destination) => {
      if (!origin || !destination) return;
      
      setLoading(true);
      try{
          const res = await axios.get("http://localhost:4000/api/driver/routemap", {
            params: { origin, destination }
          });
          console.log(res)
          const analyse = res.data.map(route => {
            const distance = route.legs[0].distance.value / 1000;  //m-->km
            const duration = route.legs[0].duration.value / 3600;   //s -->hr
            const overview_polyline=route.overview_polyline.points;
            const decodedPath = polyline.decode(overview_polyline);       /////////////////////////////////
            const pathCoords = decodedPath.map(([lat, lng]) => ({ lat, lng })); ////////////////////
            const score = distance * 0.5 + duration * 0.5;
           
            
            return {
              summary: route.summary,
              distanceText: route.legs[0].distance.text,
              durationText: route.legs[0].duration.text,
              distance,
              duration,
              pathCoords,
              score
            }
          })
          console.log(analyse)
          const best = analyse.reduce((a,b) => (a.score < b.score ? a : b))
          setAllRoutes(analyse)
          setBestRoute(best)
          console.log("Best route --->", best);
      } catch(err) {
          console.error("Failed to fetch routes:", err);
          alert("Failed to calculate routes. Please try again.");
      } finally {
          setLoading(false);
      }
    };

    const sendRequest = () => {
      //const userId = localStorage.getItem("userId");
      const userId = sessionStorage.getItem("userId");
        if (!pickup || !dropout || !pickupCoords || !dropoutCoords) {
          alert("Please select both pickup and dropout locations");
          return;
        }

        if (!bestRoute) {
          alert("Calculating best route... Please wait.");
          return;
        }

        socket.emit("rideRequest", {
          userId,
          pickup,
          dropout,
          bestRoute,
          /* pickupLat: pickupCoords.lat,
          pickupLng: pickupCoords.lng, */
          pickupLat: pickupCoords.lat,      // ✅ NEW
          pickupLng: pickupCoords.lng,      // ✅ NEW
          dropoutLat:dropoutCoords.lat,
          dropoutLng:dropoutCoords.lng,

        /*   dropoutLat: dropoutCoords.lat,
          dropoutLng: dropoutCoords.lng,
          bestRoute: {
            summary: bestRoute.summary,
            distance: bestRoute.distanceText,
            duration: bestRoute.durationText,
            score: bestRoute.score
          } */
        });

        /* alert(`✅ Ride request sent:\n${pickup} → ${dropout}\nBest Route: ${bestRoute.summary}\nDistance: ${bestRoute.distanceText}, Duration: ${bestRoute.durationText}`); */
        alert(`✅ Ride request sent: ${pickup} ${pickupCoords.lat} ${pickupCoords.lng} ${bestRoute.distanceText} →`);
    }

  /*   useEffect(() => {
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_API}&libraries=places`;
        script.async = true;
        
        script.onload = () => {
          // Pickup autocomplete
          const pickupAutocomplete = new window.google.maps.places.Autocomplete(inputRef.current);
          pickupAutocomplete.addListener('place_changed', () => {
            const place = pickupAutocomplete.getPlace();
            if (place.geometry) {
              const coords = {
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng()
              };
              setPickup(place.formatted_address);
              setPickupCoords(coords);
              
              // Fetch routes if both locations are set
              if (dropoutCoords) {
                const origin = `${coords.lat},${coords.lng}`;
                const destination = `${dropoutCoords.lat},${dropoutCoords.lng}`;
                fetchBestRoute(origin, destination);
              }
            }
          });

          // Dropout autocomplete
          const dropoutAutocomplete = new window.google.maps.places.Autocomplete(dropoutRef.current);
          dropoutAutocomplete.addListener('place_changed', () => {
            const place = dropoutAutocomplete.getPlace();
            if (place.geometry) {
              const coords = {
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng()
              };
              setDropout(place.formatted_address);
              setDropoutCoords(coords);
              
              // Fetch routes if both locations are set
              if (pickupCoords) {
                const origin = `${pickupCoords.lat},${pickupCoords.lng}`;
                const destination = `${coords.lat},${coords.lng}`;
                fetchBestRoute(origin, destination);
              }
            }
          });
        };
        
        document.head.appendChild(script);
    }, [pickupCoords, dropoutCoords]); */
  useEffect(() => {
      const scriptId = "google-maps-script";

      function init() {
        if (!window.google || !window.google.maps || !window.google.maps.places) {
          console.warn("Google maps not available");
          return;
        }

        // pickup autocomplete - only create once
        if (!pickupAutocompleteRef.current && inputRef.current) {
          const ac = new window.google.maps.places.Autocomplete(inputRef.current, {
            types: ["geocode"],
            componentRestrictions: { country: "in" },
          });

          try { ac.setFields(["formatted_address", "geometry"]); } catch (e) {}

          ac.addListener("place_changed", () => {
            const place = ac.getPlace();
            if (!place || !place.geometry) return;

            const coords = {
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng(),
            };

            // ONLY update state here — do not call fetchBestRoute here
            setPickup(place.formatted_address);
            setPickupCoords(coords);
          });

          pickupAutocompleteRef.current = ac;
        }

        // dropout autocomplete - only create once
        if (!dropoutAutocompleteRef.current && dropoutRef.current) {
          const ac = new window.google.maps.places.Autocomplete(dropoutRef.current, {
            types: ["geocode"],
            componentRestrictions: { country: "in" },
          });

          try { ac.setFields(["formatted_address", "geometry"]); } catch (e) {}

          ac.addListener("place_changed", () => {
            const place = ac.getPlace();
            if (!place || !place.geometry) return;

            const coords = {
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng(),
            };

            // ONLY update state here — do not call fetchBestRoute here
            setDropout(place.formatted_address);
            setDropoutCoords(coords);
          });

          dropoutAutocompleteRef.current = ac;
        }
      }

      // Load script only once
      if (!document.getElementById(scriptId)) {
        const script = document.createElement("script");
        script.id = scriptId;
        script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_API}&libraries=places`;
        script.async = true;
        script.onload = init;
        document.head.appendChild(script);
      } else {
        init();
      }
    }, []); // run once

    useEffect(() => {
      if (!pickupCoords || !dropoutCoords) return;
      const origin = `${pickupCoords.lat},${pickupCoords.lng}`;
      const destination = `${dropoutCoords.lat},${dropoutCoords.lng}`;
      fetchBestRoute(origin, destination);
    }, [pickupCoords, dropoutCoords]);





    return (
        <div style={{ padding: "20px", maxWidth: "600px" }}>
            <h2>User Ride Request</h2>
            
            <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", marginBottom: "5px" }}>Pickup Location:</label>
                <input
                    ref={inputRef}
                    type="text"
                    placeholder="Enter pickup location"
                    style={{ width: "100%", padding: "8px" }}
                />
            </div>

            <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", marginBottom: "5px" }}>Dropout Location:</label>
                <input
                    ref={dropoutRef}
                    type="text"
                    placeholder="Enter dropout location"
                    style={{ width: "100%", padding: "8px" }}
                />
            </div>

            {loading && <p>Calculating best route...</p>}

            {bestRoute && (
                <div style={{ 
                    backgroundColor: "#e8f5e9", 
                    padding: "15px", 
                    marginBottom: "15px",
                    border: "2px solid #4caf50",
                    borderRadius: "8px"
                }}>
                    <h3 style={{ margin: "0 0 10px 0" }}>✓ Best Route Found</h3>
                    <p style={{ margin: "5px 0" }}><strong>Route:</strong> {bestRoute.summary}</p>
                    <p style={{ margin: "5px 0" }}><strong>Distance:</strong> {bestRoute.distanceText}</p>
                    <p style={{ margin: "5px 0" }}><strong>Duration:</strong> {bestRoute.durationText}</p>
                </div>
            )}

            {allRoutes.length > 1 && (
                <div style={{ marginBottom: "15px" }}>
                    <h4>All Available Routes:</h4>
                    <ul style={{ fontSize: "13px" }}>
                        {allRoutes.map((route, i) => (
                            <li key={i} style={{ 
                                marginBottom: "8px",
                                color: route === bestRoute ? "#2e7d32" : "#333",
                                fontWeight: route === bestRoute ? "bold" : "normal"
                            }}>
                                {route.summary} — {route.distanceText} ({route.durationText})
                                {route === bestRoute && " ⭐ BEST"}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <button 
                onClick={sendRequest}
                disabled={loading || !bestRoute}
                style={{
                    padding: "10px 20px",
                    fontSize: "16px",
                    backgroundColor: loading || !bestRoute ? "#ccc" : "#4caf50",
                    color: "white",
                    border: "none",
                    borderRadius: "5px",
                    cursor: loading || !bestRoute ? "not-allowed" : "pointer"
                }}
            >
                {loading ? "Calculating..." : "Send Ride Request"}
            </button>
        </div>
    )
}

export default TestUser