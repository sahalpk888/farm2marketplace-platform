import React, { useEffect, useState, useRef } from "react";
import { GoogleMap, DirectionsRenderer, Marker } from "@react-google-maps/api";
import { Navigation, MapPin } from "lucide-react";

const containerStyle = {
  width: "100%",
  height: "100vh",
};

const CleanMapNavigation = () => {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [destination] = useState({ lat: 13.0827, lng: 80.2707 }); // Chennai
  const [directions, setDirections] = useState(null);
  const [distanceRemaining, setDistanceRemaining] = useState("");
  const [timeRemaining, setTimeRemaining] = useState("");
  const [hasArrived, setHasArrived] = useState(false);
  const [locationError, setLocationError] = useState("");
  const mapRef = useRef(null);
  const watchIdRef = useRef(null);

  // Get user's current location and watch for changes
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      return;
    }

    // Get initial position
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const pos = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCurrentLocation(pos);
      },
      (error) => {
        setLocationError("Unable to get your location. Please enable GPS.");
        console.error(error);
      },
      { enableHighAccuracy: true }
    );

    // Watch position changes (real-time tracking)
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const pos = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCurrentLocation(pos);
      },
      (error) => {
        console.error("Error watching position:", error);
      },
      {
        enableHighAccuracy: true,
        timeout: 3000,
        maximumAge: 0, // Don't use cached location
      }
    );

    return () => {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  // Calculate route ONLY ONCE when location is first available
  useEffect(() => {
    if (!currentLocation || !window.google || directions) return;

    const directionsService = new window.google.maps.DirectionsService();

    directionsService.route(
      {
        origin: currentLocation,
        destination: destination,
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK) {
          setDirections(result);
          const route = result.routes[0];
          const leg = route.legs[0];
          setDistanceRemaining(leg.distance.text);
          setTimeRemaining(leg.duration.text);
        } else {
          console.error("Directions request failed:", status);
        }
      }
    );
  }, [currentLocation, destination, directions]);

  // Check if arrived
  useEffect(() => {
    if (!currentLocation || !destination) return;

    const distToDest = calculateDistance(
      currentLocation.lat,
      currentLocation.lng,
      destination.lat,
      destination.lng
    );

    if (distToDest < 0.05) { // 50 meters
      setHasArrived(true);
    }
  }, [currentLocation, destination]);

  // Auto-center map on current location SMOOTHLY
  useEffect(() => {
    if (currentLocation && mapRef.current) {
      // Smooth pan to current location without resetting zoom
      mapRef.current.panTo(currentLocation);
    }
  }, [currentLocation]);

  // Calculate distance between two coordinates
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  if (locationError) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        background: "#f5f5f5",
        padding: "20px",
        textAlign: "center"
      }}>
        <div>
          <MapPin size={64} color="#EA4335" />
          <h2 style={{ marginTop: "20px", color: "#333" }}>Location Access Required</h2>
          <p style={{ color: "#666", marginTop: "10px", lineHeight: "1.6" }}>{locationError}</p>
          <p style={{ color: "#999", fontSize: "0.9rem", marginTop: "15px" }}>
            Enable location in your browser settings
          </p>
        </div>
      </div>
    );
  }

  if (!currentLocation) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        background: "#f5f5f5"
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: "50px",
            height: "50px",
            border: "4px solid #4285F4",
            borderTop: "4px solid transparent",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            margin: "0 auto"
          }}></div>
          <p style={{ marginTop: "20px", color: "#666", fontSize: "1rem" }}>Getting your location...</p>
        </div>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{ position: "relative", height: "100vh", width: "100%" }}>
      {/* Full Map View */}
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={currentLocation}
        zoom={15}
        onLoad={(map) => {
          mapRef.current = map;
          // Set initial zoom when map loads
          if (currentLocation) {
            map.setZoom(16);
          }
        }}
        options={{
          disableDefaultUI: false,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          zoomControlOptions: {
            position: window.google?.maps?.ControlPosition?.RIGHT_CENTER,
          },
        }}
      >
        {/* Current location marker - Blue dot like Google Maps */}
        <Marker
          position={currentLocation}
          icon={{
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: "#4285F4",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 3,
          }}
          zIndex={1000}
        />

        {/* Small blue circle around current location */}
        <Marker
          position={currentLocation}
          icon={{
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 15,
            fillColor: "#4285F4",
            fillOpacity: 0.2,
            strokeColor: "#4285F4",
            strokeWeight: 1,
          }}
          zIndex={999}
        />

        {/* Route with directions */}
        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              suppressMarkers: true,
              polylineOptions: {
                strokeColor: "#4285F4",
                strokeOpacity: 0.8,
                strokeWeight: 5,
              },
            }}
          />
        )}

        {/* Destination marker - Red pin */}
        <Marker 
          position={destination}
          label={{
            text: "📍",
            fontSize: "32px",
          }}
        />
      </GoogleMap>

      {/* Arrival Banner */}
      {hasArrived && (
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(255, 255, 255, 0.98)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 2000,
        }}>
          <div style={{
            textAlign: "center",
            padding: "40px"
          }}>
            <div style={{ fontSize: "4rem", marginBottom: "20px" }}>🎉</div>
            <div style={{
              fontSize: "2rem",
              fontWeight: "bold",
              color: "#1a73e8",
              marginBottom: "10px"
            }}>
              You've Arrived!
            </div>
            <div style={{ fontSize: "1.2rem", color: "#666" }}>
              Chennai, Tamil Nadu
            </div>
          </div>
        </div>
      )}

      {/* Compact Info Card at Top */}
      {!hasArrived && distanceRemaining && (
        <div style={{
          position: "absolute",
          top: "20px",
          left: "50%",
          transform: "translateX(-50%)",
          background: "white",
          borderRadius: "24px",
          padding: "12px 24px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          gap: "15px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Navigation size={20} color="#1a73e8" />
            <div>
              <div style={{ fontSize: "1.1rem", fontWeight: "700", color: "#202124" }}>
                {distanceRemaining}
              </div>
              <div style={{ fontSize: "0.85rem", color: "#5f6368" }}>
                {timeRemaining}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Destination Info at Bottom */}
      {!hasArrived && (
        <div style={{
          position: "absolute",
          bottom: "20px",
          left: "20px",
          right: "20px",
          background: "white",
          borderRadius: "16px",
          padding: "16px 20px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
          zIndex: 1000,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "40px",
              height: "40px",
              background: "#EA4335",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.2rem"
            }}>
              📍
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "0.75rem", color: "#5f6368", marginBottom: "2px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Destination
              </div>
              <div style={{ fontSize: "1rem", fontWeight: "600", color: "#202124" }}>
                Chennai, Tamil Nadu
              </div>
            </div>
            <div style={{
              background: "#E8F0FE",
              color: "#1a73e8",
              padding: "6px 12px",
              borderRadius: "12px",
              fontSize: "0.75rem",
              fontWeight: "600"
            }}>
              LIVE
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CleanMapNavigation;