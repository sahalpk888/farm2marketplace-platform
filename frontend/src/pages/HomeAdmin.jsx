import React, { useState, useRef, useEffect } from "react";
import DeliveryRow from "../component/DeliveryRow";
import { useAppContext } from "../context/AppContext";
import socket from "././User/Socket";
import { useParams } from "react-router-dom";

const HomeAdmin = () => {
  const{driverId}=useParams()

  const [available, setAvailable] = useState(false);
  const [RideData, setRideData] = useState(null);
  const { deliveries } = useAppContext();

  // Location state
  const inputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const locationSubmittedRef = useRef(false);

  const [location, setLocation] = useState({
    address: "",
    lat: null,
    lng: null,
  });

  // suggestions from LocationIQ
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  // ---------------- Socket setup (unchanged) ----------------
  useEffect(() => {
    if (!driverId) return;

    socket.on("connect", () => {
      console.log("✅ Socket connected:", socket.id);
      // If driver is online and has a location, inform backend
      if (available && location.lat && location.lng) {
        socket.emit("driverOnline", { driverId, lat: location.lat, lng: location.lng });
      }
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
  }, [driverId, available, location.lat, location.lng]);

  // ---------------- availability toggle ----------------
  const handleToggleAvailability = () => {
    setAvailable((v) => !v);
    // when going offline, clear suggestions and not submitted
    if (available) {
      setSuggestions([]);
      locationSubmittedRef.current = false;
    }
  };

  // ---------------- submitLocation (unchanged logic) ----------------
  const submitLocation = async () => {
    if (!driverId || !location.lat || !location.lng) {
      alert("Please select a valid location first");
      return;
    }

    if (locationSubmittedRef.current) {
      console.log("⚠️ Location already submitted");
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/driver/updatedriver`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ driverId, ...location }),
      });
      const data = await res.json();
      console.log("✅ Location updated:", data);

      socket.emit("driverOnline", { driverId, lat: location.lat, lng: location.lng });
      locationSubmittedRef.current = true;
      alert("✅ Location updated and you're now online!");
    } catch (err) {
      console.error("Update error:", err);
      alert("❌ Failed to update location. Please try again.");
    }
  };

  // ---------------- LocationIQ autocomplete helpers ----------------
  // Debounced fetch suggestions
  const fetchLocationIQSuggestions = async (query) => {
    if (!query || query.trim().length === 0) {
      setSuggestions([]);
      return;
    }

    setLoadingSuggestions(true);
    try {
      // countrycodes=in restricts to India; limit=6 results
      const url = `https://api.locationiq.com/v1/autocomplete.php?key=${import.meta.env.VITE_LOCATIONIQ_KEY}&q=${encodeURIComponent(
        query
      )}&limit=6&countrycodes=in&addressdetails=0`;
      const res = await fetch(url);
      if (!res.ok) {
        console.warn("LocationIQ error", res.status);
        setSuggestions([]);
        setLoadingSuggestions(false);
        return;
      }
      const data = await res.json();
      if (!Array.isArray(data)) {
        setSuggestions([]);
        setLoadingSuggestions(false);
        return;
      }
      const items = data.map((item) => ({
        id: item.place_id || `${item.lat}-${item.lon}`,
        display_name: item.display_name,
        lat: item.lat,
        lon: item.lon,
      }));
      setSuggestions(items);
    } catch (err) {
      console.error("LocationIQ fetch failed", err);
      setSuggestions([]);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  // Input change handler with debounce
  const handleLocationInput = (e) => {
    const q = e.target.value;
    setLocation((prev) => ({ ...prev, address: q }));
    setSuggestions([]);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);

    // debounce 300ms
    typingTimerRef.current = setTimeout(() => {
      fetchLocationIQSuggestions(q);
      typingTimerRef.current = null;
    }, 300);
  };

  // When user selects a suggestion
  const selectSuggestion = (item) => {
    const loc = { address: item.display_name, lat: Number(item.lat), lng: Number(item.lon) };
    setLocation(loc);
    setSuggestions([]);
    locationSubmittedRef.current = false;
  };

  // close suggestions on outside click (optional UX)
  useEffect(() => {
    const onClick = (ev) => {
      if (!inputRef.current) return;
      if (!inputRef.current.contains(ev.target)) {
        setSuggestions([]);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // ---------------- render ----------------
  return (
    <div className="w-full h-full">
      <div className="w-full flex justify-between m-auto w-48 px-20 mt-5 p-8">
        <div style={{ position: "relative", width: 520 }}>
          {available ? (
            <div>
              <h1 className="text-2xl pt-5">Enter Your Location</h1>

              <input
                ref={inputRef}
                type="text"
                placeholder="Enter your location"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                onChange={handleLocationInput}
                value={location.address}
                autoComplete="off"
                aria-autocomplete="list"
              />

              {/* Suggestions dropdown */}
              {available && suggestions.length > 0 && (
                <ul
                  className="absolute left-0 right-0 bg-white border mt-1 rounded shadow max-h-56 overflow-auto z-50"
                  style={{ listStyle: "none", padding: 0, marginTop: 8 }}
                >
                  {suggestions.map((s) => (
                    <li
                      key={s.id}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                      onClick={() => selectSuggestion(s)}
                    >
                      {s.display_name}
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex items-center gap-3 mt-3">
                <button
                  onClick={submitLocation}
                  className="w-40 h-10 bg-blue-500 text-white rounded px-4"
                  disabled={!location.lat || !location.lng}
                >
                  {locationSubmittedRef.current ? "✓ Submitted" : "Submit Location"}
                </button>

                {loadingSuggestions && <span className="text-sm text-gray-500">Searching...</span>}
              </div>

              {location.lat && (
                <p className="text-sm text-gray-600 mt-2">Selected: {location.address}</p>
              )}
            </div>
          ) : (
            <p className="text-2xl pt-5">You are Offline</p>
          )}
        </div>

        <div>
          <button
            className="w-30 h-20 rounded-full bg-gradient-to-b from-blue-500 to-blue-700 shadow-lg border border-blue-800 flex items-center justify-center text-white text-sm active:translate-y-1 active:shadow-sm cursor-pointer transition-all duration-150"
            onClick={handleToggleAvailability}
          >
            {available ? "GO OFFLINE" : "GO ONLINE"}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-center">
        <div className="w-100 h-80 bg-red-200 p-4">
          {RideData ? (
            <>
              <h1 className="text-center text-2xl font-bold bg-primary">New Ride Request</h1>
              <p className="text-xl text-primary p-2 mt-3">Pickup: <span className="text-primary-dull">{RideData.pickup}</span></p>
              <p className="text-xl text-primary p-2">Dropout: <span className="text-primary-dull">{RideData.dropout}</span></p>
              <p className="text-xl text-primary p-2">Item: <span className="text-primary-dull">{RideData.selectedItem}</span></p>
              <p className="text-xl text-primary p-2">Weight: <span className="text-primary-dull">{RideData.weightvalue}</span></p>

              {RideData.routeInfo && (
                <div className="p-5">
                  <p className="text-sm">Route: {RideData.routeInfo.summary}</p>
                  <p className="text-sm">Distance: {RideData.routeInfo.distanceText}</p>
                  <p className="text-sm">Duration: {RideData.routeInfo.durationText}</p>
                  <p className="text-sm">Duration: {RideData.routeInfo.selectedItem}</p>
                </div>
              )}

              <div className="flex items-center justify-center gap-4">
                <button className="w-30 h-10 bg-green-500 text-white rounded px-4" onClick={() => {
                  if (!RideData) return;
                  socket.emit("rideAccepted", { userId: RideData.userId, driverId });
                  alert("✅ Ride accepted — user will be notified!");
                  setRideData(null);
                }}>
                  Accept Ride
                </button>
                <button className="w-30 h-10 bg-red-500 text-white rounded px-4" onClick={() => setRideData(null)}>
                  Decline
                </button>
              </div>
            </>
          ) : (
            <p className="text-center text-xl pt-10">No Active Ride Requests</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomeAdmin;
