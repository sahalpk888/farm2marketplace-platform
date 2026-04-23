import React, { useEffect, useState, useRef } from "react";
import socket from "./Socket";
import { useAppContext } from "../../context/AppContext";
import UserChat from "../../component/UserChatBOT";
import UserChatBOT from "../../component/UserChatBOT";

const TestUser = () => {
  const [pickup, setPickup] = useState("");
  const [dropout, setDropout] = useState("");
  const [pickupCoords, setPickupCoords] = useState(null);
  const [dropoutCoords, setDropoutCoords] = useState(null);
  const [distanceText, setDistanceText] = useState("");
  const [durationText, setDurationText] = useState("");
  const [loading, setLoading] = useState(false);


  const{orderId,setOrderId}=useAppContext()

  const inputRef = useRef(null);
  const dropoutRef = useRef(null);
  const pickupAutocompleteRef = useRef(null);
  const dropoutAutocompleteRef = useRef(null);
  const directionsServiceRef = useRef(null);
  
  // 🔥 SESSION TOKENS - This is the KEY optimization!
  const pickupSessionTokenRef = useRef(null);
  const dropoutSessionTokenRef = useRef(null);

  // Socket setup
  useEffect(() => {
    let userId = sessionStorage.getItem("userId");
    if (!userId) {
      userId = "user" + Math.floor(10000 + Math.random() * 90000);
      sessionStorage.setItem("userId", userId);
    }

    const registerUser = () => {
      socket.emit("UserOnline", { userId });
      console.log("✅ UserOnline emitted for:", userId);
    };

    if (socket.connected) registerUser();
    socket.on("connect", registerUser);

    socket.on("rideConfirmed", (data) => {
      alert(data.message);
    });
    socket.on("pickupOtpGenerate", ({ otp }) => {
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
      socket.off("pickupOtpGenerate");
      socket.off("pickupConfirmed");
    };
  }, []);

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

  // Send ride request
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
    const orderId=`ORD${Date.now()}${Math.floor(Math.random() * 1000)}`
    setOrderId(orderId)

    socket.emit("rideRequest", {
      userId,
      pickup,
      dropout,
      pickupLat: pickupCoords.lat,
      pickupLng: pickupCoords.lng,
      dropoutLat: dropoutCoords.lat,
      dropoutLng: dropoutCoords.lng,
      distanceText,
      durationText,
      orderId
    });

    alert(`✅ Ride request sent!\n${pickup} → ${dropout}\n${distanceText}, ${durationText}`);
  };

  return (
    <div className="p-5 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">User Ride Request</h2>

      {/* Pickup Location */}
      <div className="mb-4">
        <label className="block mb-2 font-medium">Pickup Location</label>
        <input
          ref={inputRef}
          type="text"
          placeholder="Enter pickup location"
          className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
        />
      </div>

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

      {/* Loading State */}
      {loading && (
        <div className="mb-4 p-3 bg-blue-50 border-2 border-blue-300 rounded-lg">
          <p className="text-blue-700 font-medium">🔄 Calculating route...</p>
        </div>
      )}

      {/* Route Information */}
      {distanceText && durationText && (
        <div className="mb-4 p-4 bg-green-50 border-2 border-green-500 rounded-lg">
          <h3 className="font-bold text-green-800 mb-2">✓ Route Details</h3>
          <p className="mb-1">
            <strong>Distance:</strong> {distanceText}
          </p>
          <p>
            <strong>Duration:</strong> {durationText}
          </p>
        </div>
      )}

      {/* Send Request Button */}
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

      {/* 🔥 CHAT APPEARS AFTER ORDER IS CREATED */}
    {
        orderId && <UserChatBOT />
    }

      
    </div>
  );
};

export default TestUser;