/* import React, { useRef, useState } from 'react'
import { useJsApiLoader, Autocomplete } from "@react-google-maps/api";


const MapUser = () => {

    const {isLoaded}=useJsApiLoader({
        googleMapsApiKey:import.meta.env.VITE_GOOGLE_API,
        libraries: ["places"]
    })

    const [pickup,Setpickup]=useState(null)
    const pickupref=useRef(null)

    const ChangePick=()=>{
        if(pickupref.current){
            const place=pickupref.current.getPlace();
            Setpickup({
                lat:place.geometry.location.lat(),
                lng:place.geometry.location.lng()
            })
        }
    }
     if (!isLoaded) return <div>Loading Google Maps...</div>


  return (
    <div>
       
       <Autocomplete onLoad={(ref)=>pickupref.current=ref} onPlaceChanged={ChangePick}>
          <input type="text" placeholder='Enter Pickup' className='border-2'/>
       </Autocomplete>


       <input type="text" placeholder='Enter Dropout' className='border-2' />


    </div>
  )
}

export default MapUser */

import React, { useEffect, useRef, useState } from "react";

const MapUser = () => {
  const [pickup, setPickup] = useState(null);
  const [dropoff, setDropoff] = useState(null);
  const pickupRef = useRef(null);
  const dropoffRef = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);


    // Add this useEffect after your pickup & dropoff states are set
  useEffect(() => {
    if (!pickup || !dropoff || !window.google) return;

    const service = new window.google.maps.DistanceMatrixService();
    service.getDistanceMatrix(
      {
        origins: [{ lat: pickup.lat, lng: pickup.lng }],
        destinations: [{ lat: dropoff.lat, lng: dropoff.lng }],
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (response, status) => {
        if (status === "OK") {
          const element = response.rows[0].elements[0];
          console.log("Distance:", element.distance.text);
          console.log("Duration:", element.duration.text);
        } else {
          console.error("DistanceMatrixService error:", status);
        }
      }
    );
  }, [pickup, dropoff]);
  


  // 1️⃣ Load Google Maps JS API with async + defer + callback
  useEffect(() => {
    if (window.google) return setMapLoaded(true);

    window.initMap = () => setMapLoaded(true);

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_API}&libraries=places&callback=initMap`;
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  }, []);

  // 2️⃣ Initialize Pickup Autocomplete
  useEffect(() => {
    if (!mapLoaded || !pickupRef.current) return;

    const pickupAutocomplete = new window.google.maps.places.Autocomplete(pickupRef.current, {
      fields: ["geometry", "name", "formatted_address"],
    });

    pickupAutocomplete.addListener("place_changed", () => {
      const place = pickupAutocomplete.getPlace();
      if (!place.geometry) return;

      setPickup({
        name: place.name,
        address: place.formatted_address,
        lat: place.geometry.location.lat(),
        lng: place.geometry.location.lng(),
      });
    });
  }, [mapLoaded]);

  // 3️⃣ Initialize Dropoff Autocomplete
  useEffect(() => {
    if (!mapLoaded || !dropoffRef.current) return;

    const dropoffAutocomplete = new window.google.maps.places.Autocomplete(dropoffRef.current, {
      fields: ["geometry", "name", "formatted_address"],
    });

    dropoffAutocomplete.addListener("place_changed", () => {
      const place = dropoffAutocomplete.getPlace();
      if (!place.geometry) return;

      setDropoff({
        name: place.name,
        address: place.formatted_address,
        lat: place.geometry.location.lat(),
        lng: place.geometry.location.lng(),
      });
    });
  }, [mapLoaded]);

  if (!mapLoaded) return <div>Loading Google Maps...</div>;

  


   

  return (
    <div className="space-y-4 max-w-md mx-auto mt-10">
      <input
        ref={pickupRef}
        type="text"
        placeholder="Enter Pickup"
        className="border-2 px-2 py-1 w-full"
      />

      <input
        ref={dropoffRef}
        type="text"
        placeholder="Enter Dropoff"
        className="border-2 px-2 py-1 w-full"
      />

      {pickup && (
        <div>
          <h3>Pickup:</h3>
          <p>Name: {pickup.name}</p>
          <p>Address: {pickup.address}</p>
          <p>Latitude: {pickup.lat}</p>
          <p>Longitude: {pickup.lng}</p>
        </div>
      )}

      {dropoff && (
        <div>
          <h3>Dropoff:</h3>
          <p>Name: {dropoff.name}</p>
          <p>Address: {dropoff.address}</p>
          <p>Latitude: {dropoff.lat}</p>
          <p>Longitude: {dropoff.lng}</p>
        </div>
      )}
    </div>
  );
};

export default MapUser;
