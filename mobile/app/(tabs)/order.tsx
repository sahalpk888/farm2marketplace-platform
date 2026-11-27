import React, { useState, useRef, useEffect } from 'react'
import { Switch, Text, TouchableOpacity, View, Alert, FlatList, Button, TextInput } from 'react-native'
import { useAppContext } from '../context/appcontext'
import { GooglePlacesAutocomplete } from "react-native-google-places-autocomplete";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/authContext';
import socket from '../services/socket.js'// ✅ Import socket
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import * as polyline from '@mapbox/polyline';
import { useRoute } from '@react-navigation/native';
import { apiFetch } from '../utils/api';






type SectionItem = {
  id: string;
  type: string;
};


type Location = {
  address: string;
  lat: number | null;
  lng: number | null;
};


const Order = () => {
  const { enabled, setEnabled,rideData,setRidedata  } = useAppContext()
  const { driver } = useAuth()
  const [available, setAvailable] = useState(false)
  const autocompleteRef = useRef(null);

  

  const [inputText, setInputText] = useState("");
  const[detailShow,setDetailshow]=useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(0); // ADD THIS
  const [pickOtp, setPickOtp] = useState(["", "", "", ""]);
  const otpRef = useRef<Array<TextInput | null>>([]);
  const [dropOtp, setdropOtp] = useState(["", "", "", ""]);
  const dropotpRef = useRef<Array<TextInput | null>>([]);
  const[overPickup,setoverpickup]=useState(false)
  const rideDataRef = useRef(null);



///for getting the details after exit the app also ..stroed in database
useEffect(() => {
  const fetchActiveRide = async () => {
    if (!driver?.id) return;

    try {
      const token = await AsyncStorage.getItem('driverToken');
       const res = await apiFetch('/api/driver/active', {
        headers: { Authorization: `Bearer ${token}` }
      }); 

      const data = await res.json();
      
      if (data.success && data.activeRide) {
        console.log('✅ Restored active ride from DB:', data.activeRide);
        
        // ✅ Restore all state
        setRidedata(data.activeRide);
        setAvailable(true);
        setDetailshow(true);
        
        // ✅ Restore pickup verification status
        if (data.activeRide.pickupVerified) {
          setoverpickup(true);
        }
        
        // ✅ Restore online status
        if (data.isOnline) {
          setEnabled(true);
        }
        
        // ✅ Restore driver location (for autocomplete display)
        if (data.driverLocation && data.driverLocation.coordinates) {
          const [lng, lat] = data.driverLocation.coordinates;
          setLocation({
            address: driver.location?.address || 'Current Location',
            lat: lat,
            lng: lng
          });
        }
      }
    } catch (err) {
      console.error('❌ Failed to fetch active ride:', err);
    }
  };

  fetchActiveRide();
}, [driver?.id]);



  /* ----------------------------------------- */

  const mapRef = useRef(null);

  const [driverLocation, setDriverLocation] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [routeFetched, setRouteFetched] = useState(false); // IMPORTANT

  useEffect(() => {
        let subscription;


        (async () => {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status !== 'granted') return;

          subscription = await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.BestForNavigation,
              timeInterval: 1000,
              distanceInterval: 5,
            },
            (location) => {
              const coords = {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
              };

              setDriverLocation(coords);

                // ✅ SPEED (THIS IS ALL YOU NEED)
            const speedMps = location.coords.speed;
            if (speedMps !== null && speedMps >= 0) {
              setCurrentSpeed(Math.round(speedMps * 3.6));
            }

          
              // Camera follow
              if (available && mapRef.current && routeFetched) {
                mapRef.current.animateCamera({
                  center: coords,
                  pitch: 0,
                  heading: location.coords.heading || 0,
                  zoom: 18,
                }, { duration: 1500 });
              }
            }
          );
        })();

        return () => subscription?.remove();

}, [available, routeFetched]);

     const fetchRouteOnce = async () => {
          try {
            const origin = `${driverLocation.latitude},${driverLocation.longitude}`;
            const destination = `${rideData.pickupLat},${rideData.pickupLng}`;

            const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin}&destination=${destination}&key=${process.env.EXPO_PUBLIC_GOOGLE_API_KEY}`;

            console.log('🔍 Fetching route...');

            const res = await fetch(url);
            const data = await res.json();

          

            console.log('📊 API Response status:', data.status);

            if (data.status !== 'OK') {
              console.log('❌ API Error:', data.error_message || data.status);
              return;
            }

            if (!data.routes || !data.routes.length) {
              console.log('❌ No routes found');
              return;
            }

            const steps = data.routes[0].legs[0].steps;

            setRidedata((prev: any) => ({
          ...prev,
          steps,   // ✅ store turn-by-turn text here
        }));

            // Get ALL the detailed steps for better curve accuracy
            const route = data.routes[0];
            const routeCoordinates = [];

            route.legs.forEach(leg => {
              leg.steps.forEach(step => {
                const stepPoints = polyline.decode(step.polyline.points);
                stepPoints.forEach(point => {
                  routeCoordinates.push({
                    latitude: point[0],
                    longitude: point[1],
                  });
                });
              });
            });

            


            console.log('✅ Route points decoded:', routeCoordinates.length);

            setRouteCoords(routeCoordinates);
            setRouteFetched(true);

          setTimeout(() => {
          if (mapRef.current && routeCoordinates.length > 0) {
            mapRef.current.fitToCoordinates(routeCoordinates, {
              edgePadding: { top: 120, right: 80, bottom: 250, left: 80 }, // Adjusted padding
              animated: true,
            });
            
            // Then zoom to current location after 2 seconds
            setTimeout(() => {
              if (mapRef.current && driverLocation) {
                mapRef.current.animateCamera({
                  center: driverLocation,
                  zoom: 17,
                }, { duration: 1000 });
              }
            }, 2000);
          }
        }, 1000);

          } catch (err) {
            console.log('❌ Route error:', err);
          }
        };

            useEffect(() => {
          if (!driverLocation || !available || routeFetched || !rideData?.pickupLat) return;
          
          fetchRouteOnce();
}, [driverLocation, available, rideData]);


  /* ------------------------------------------ */

  const toogle=async(value:boolean)=>{
    setEnabled(value);
    try{
        const token = await AsyncStorage.getItem('driverToken')
        await apiFetch("/api/driver/driveronline",{ 
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`, // token from login
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isOnline: value,
        }),
      });
    }catch(err){
       console.log("❌ Status update error:", err);
       Alert.alert("Error", err?.message || "Failed to update status");
      

    }

  }




  const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_API_KEY;

  const [location, setLocation] = useState<Location>({
    address: '',
    lat: null,
    lng: null
  });

    const isLocationReady = !!location.address;



         /* while savig in database */

     useEffect(() => {
        rideDataRef.current = rideData;
      }, [rideData]);



//socket for getting ride,pickup otp,dropout otp
useEffect(() => {
          if (!driver?.id) return;

          console.log("📱 Registering driver socket listeners");

          // Receive new ride requests
          const handleNewRide = (data) => {
            console.log("📩 New ride received:", data);

            Alert.alert(
              "New Ride Request!",
              `Pickup: ${data.pickup}\nDrop: ${data.dropout}\nOrder ID: ${data.orderId}`
            );

            setRidedata(data);
          };

          // Pickup OTP result
          const handleOtpVerification = async ({ success, message }) => {
            if (success) {
              Alert.alert("Success", message);
              setoverpickup(true);

              setRouteFetched(false);
              setRouteCoords([]);

              setRidedata((prev) => ({
                ...prev,
                pickupLat: prev.dropoutLat,
                pickupLng: prev.dropoutLng,
              }));

              try {
                const token = await AsyncStorage.getItem("driverToken");

                await apiFetch("/api/driver/status", {
                  method: "POST",
                  headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    driverId: driver.id,
                    pickupVerified: true,
                    status: "pickup_verified",
                  }),
                });
              } catch (error) {
                console.error("❌ Failed to update ride status:", error);
              }
            } else {
              Alert.alert("OTP Error", message);
            }
          };

          // Final OTP result
          const handleLastOtpResult = async ({ success, message }) => {
            if (!success) {
              Alert.alert("OTP Error", message);
              return;
            }

            Alert.alert("Success", message);

            const currentRide = rideDataRef.current;

            if (!currentRide) {
              console.error("❌ rideData missing");
              return;
            }

            try {
              const token = await AsyncStorage.getItem("driverToken");

              const response = await apiFetch("/api/driver/driversave", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  orderId: currentRide.orderId,
                  userId: currentRide.userId,
                  pickup: currentRide.pickup,
                  dropout: currentRide.dropout,
                  distance: currentRide.distanceText,
                  duration: currentRide.durationText,
                  fare: 32000,
                }),
              });

              const data = await response.json();

              if (!data.success) {
                console.error("❌ Save failed:", data.error);
                return;
              }

              console.log("✅ Saved to history");

              await apiFetch("/api/driver/clear", {
                method: "DELETE",
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              });

              console.log("✅ Active ride cleared from DB");

              setAvailable(false);
              setDetailshow(false);
              setRidedata(null);
              setPickOtp(["", "", "", ""]);
              setdropOtp(["", "", "", ""]);
              setoverpickup(false);
              setRouteCoords([]);
              setRouteFetched(false);
              setDriverLocation(null);
              setCurrentSpeed(0);

            } catch (error) {
              console.error("❌ Save error:", error);
            }
          };

          // Drop OTP result
          const handleDropoutOtpResult = ({ success, message }) => {
            if (success) {
              Alert.alert(
                "Ride Completed",
                message || "Ride finished successfully"
              );
            } else {
              Alert.alert(
                "Error",
                message || "Drop OTP incorrect"
              );
            }
          };

          // Register listeners
          socket.on("newRide", handleNewRide);
          socket.on("otpVerificationResult", handleOtpVerification);
          socket.on("LastotpResult", handleLastOtpResult);
          socket.on("dropoutOtpResult", handleDropoutOtpResult);

          // IMPORTANT:
          // AuthContext connects the socket using connectSocket(token).
          // Do not create another socket connection here.

          return () => {
            socket.off("newRide", handleNewRide);
            socket.off("otpVerificationResult", handleOtpVerification);
            socket.off("LastotpResult", handleLastOtpResult);
            socket.off("dropoutOtpResult", handleDropoutOtpResult);
          };

}, [driver?.id]);



  const sahal = "129246474432"

    // Submit location
  const handleLocationSubmit = async () => {
    console.log("Submitted:", location);
    if (!location.lat || !location.lng || !driver?.id) {
      Alert.alert('Error', 'Please enter a valid location');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('driverToken');
      const res = await apiFetch('/api/driver/updatedriver', { 
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ driverId: driver.id, ...location }),
      });

      const data = await res.json();
      
      if (data.success) {
        Alert.alert('Success', 'Location updated!');
        // ✅ Emit to socket AFTER successful database update
        socket.emit('driverOnline', {
          driverId: driver.id,
          lat: location.lat,
          lng: location.lng,
        });
        console.log('✅ Emitted driverOnline to socket:', {
          driverId: driver.id,
          lat: location.lat,
          lng: location.lng
        });
      
        
        
      }
    } catch (err) {
      console.error('Update error:', err);
      Alert.alert('Error', 'Failed to update location');
    }
  };


  const handleChange = (text: string, index: number) => {
  const digit = text.replace(/\D/g, "").slice(0, 1);

  const newOtp = [...pickOtp];
  newOtp[index] = digit;
  setPickOtp(newOtp);

  // Auto-focus next box
  if (digit && index < 3) {
    otpRef.current[index + 1]?.focus();
  }

  // Backspace → move to previous
  if (!digit && index > 0) {
    otpRef.current[index - 1]?.focus();
  }
};

const handleSubmit = () => {
  const code = pickOtp.join("");

  if (code.length !== 4) {
    Alert.alert("Error", "Enter all 4 digits");
    return;
  }

  Alert.alert("Success", `OTP = ${code}`);
  console.log("Submitting OTP:", code);

  if (!rideData?.userId) {
    console.log("UserId missing");
    return;
  }

  socket.emit("verifypickup", {
    orderId: rideData.orderId,
    otp: code,
  });
};


 const drophandleChange = (text: string, index: number) => {
  const digit = text.replace(/\D/g, "").slice(0, 1);

  const newOtp = [...dropOtp];
  newOtp[index] = digit;
  setdropOtp(newOtp);

  // Auto-focus next box
  if (digit && index < 3) {
    dropotpRef.current[index + 1]?.focus();
  }

  // Backspace → move to previous
  if (!digit && index > 0) {
    dropotpRef.current[index - 1]?.focus();
  }
};

const drophandleSubmit = () => {
  const code = dropOtp.join("");

  if (code.length !== 4) {
    Alert.alert("Error", "Enter all 4 digits");
    return;
  }

  Alert.alert("Success", `OTP = ${code}`);
  console.log("Submitting OTP:", code);

  if (!rideData?.userId) {
    console.log("UserId missing");
    return;
  }

  socket.emit("verifydropout", {
   orderId: rideData.orderId,
    otp: code,
  driverId: driver.id,
  });
};

const delete4u=async()=>{

  
    // ✅ Clear active ride from DB
    await apiFetch('/api/driver/clear', {
      method: 'DELETE',
     
    });
    console.log('✅ Active ride cleared from DB');



    // ✅ RESET STATE ONLY AFTER SUCCESSFUL SAVE
    setAvailable(false);
    setDetailshow(false);
    setRidedata(null);
    setPickOtp(["", "", "", ""]);
    setdropOtp(["", "", "", ""]);
    setoverpickup(false);
    setRouteCoords([]);
    setRouteFetched(false);
    setDriverLocation(null);
    setCurrentSpeed(0);
  
}

const hello=async()=>{
   try {
                    const token = await AsyncStorage.getItem('driverToken');
                    await apiFetch('/api/driver/cancelride', {
                      method: 'POST',
                      headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({
                       
                        orderId: rideData.orderId
                      })
                    });
                    console.log('✅ RIDE Declined');
                  } catch (err) {
                    console.error('❌ Failed to decline ride:', err);
                  }
    

}




  // All content sections as data for FlatList
  const sections = [
    { id: 'header', type: 'header' },
    { id: 'autocomplete', type: 'autocomplete' },
    { id: 'map', type: 'map' },
    { id: 'order', type: 'order' },
    { id: 'details', type: 'details' },
    { id: 'location', type: 'location' },
  ];

  const renderSection = ({ item }: { item: SectionItem }) => {
    switch (item.type) {
      case 'header':
        return (
          <View className="w-[350px] self-center rounded-3xl h-[100px] flex-row text-center items-center mt-5 bg-gray-300 border ">
            {!available ? (
              <>
                <Text className="text-3xl  font-semibold ml-3 text-heading">
                 <Text>{enabled ? 'You are Online' : 'You are offline'}</Text>
                </Text>

                <Switch
                  value={enabled}
                  onValueChange={toogle}
                  trackColor={{ false: '#d1d5db', true: '#3b82f6' }}
                  thumbColor="#ffffff"
                  style={{ transform: [{ scale: 3 }] }}
                  className="ml-[50px]"
                />
              </>
            ) : (
              <View className='flex-col mx-6  '>
                <Text className='text-2xl '>
                  OrderId : <Text className=' px-2 text-xl font-bold text-green-700'>{rideData?.orderId}</Text>
                </Text>
                
                 <TouchableOpacity
                  onPress={delete4u}
                  className="w-[140px] h-12 rounded-xl border border-gray-300 items-center justify-center"
                >
                  <Text className="text-gray-700 text-lg font-semibold">DELTEEE (use for manula ride deleteion)</Text>
                </TouchableOpacity>

                 
                <Text className='text-2xl mt-2 '>
                  Speed : <Text className='text-green-700 font-bold '>{Math.round(currentSpeed)} km/hr</Text>
                </Text>

               
              </View>
            )}
          </View>
        );

      case 'autocomplete':
        if (!enabled || available) return null;
        return (
          <View className='w-[350px] self-center rounded-3xl mt-5 bg-gray-500 p-4'>
            <Text className='text-white text-lg mb-2'>Enter Location:</Text>
            
            <View >
              <GooglePlacesAutocomplete
                ref={autocompleteRef}
                placeholder="Type location..."
                fetchDetails={true}
                minLength={2}
                debounce={400}
                listViewDisplayed={false}
                enablePoweredByContainer={false}
                //blurOnSubmit={true}
                 textInputProps={{
                    blurOnSubmit: true,
                  }}

                onPress={(data, details = null) => {
                  const selectedLocation = {
                    address: data.description,
                    lat: details?.geometry?.location?.lat ?? null,
                    lng: details?.geometry?.location?.lng ?? null,
                  };

                  setLocation(selectedLocation);   
                  setInputText(data.description);
                }}

                query={{
                  key: GOOGLE_API_KEY,
                  language: "en",
                }}
              />
            </View>

           <TouchableOpacity
            disabled={!isLocationReady}
            onPress={handleLocationSubmit}
            className={`items-center justify-center mt-4 h-12 w-full rounded-lg ${
              isLocationReady ? "bg-blue-700" : "bg-gray-400"
            }`}
          >
            <Text className="text-xl color-white">Submit</Text>
          </TouchableOpacity>


           
          </View>
        );

    case 'map':
  if (!available || !driverLocation || !rideData) return null;


  return (
    <View style={{ height: 700, marginBottom: 20 }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={{
          latitude: driverLocation.latitude,
          longitude: driverLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={false}
        showsMyLocationButton={false}
        followsUserLocation={true}
        showsCompass={true}
        showsTraffic={false}
      >
        
        {/* Blue route line */}
{routeCoords.length > 0 && (
  <Polyline
    coordinates={routeCoords}
    strokeWidth={6}
    strokeColor="#4285F4"
    lineCap="round"
    lineJoin="round"
  />
)}
        {/* Your location - blue dot */}
        <Marker
          coordinate={driverLocation}
          anchor={{ x: 0.5, y: 0.5 }}
          flat={true}
        >
          <View style={{
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: '#4285F4',
            borderWidth: 3,
            borderColor: 'white',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 3,
          }} />
        </Marker>

        {/* Pickup location - green pin */}
        <Marker
          coordinate={{
            latitude: rideData.pickupLat,
            longitude: rideData.pickupLng,
          }}
          pinColor="green"
        />
      </MapView>
    </View>
  );
      case 'order':
          if (!enabled || available || !rideData) return null;

          return (
            <View className="self-center mt-8 w-[320px] h-[350px] rounded-2xl bg-white shadow-xl p-4">

              {/* Header */}
              <Text className="text-xl font-bold text-center text-gray-800 mb-4">
                New Order Request
              </Text>

              {/* Details */}
              <View className="space-y-3 mt-5">

                <View>
                  <Text className="text-sm text-gray-500">Pickup</Text>
                  <Text className="text-base font-semibold text-gray-800">
                    {rideData.pickup}
                  </Text>
                </View>

                <View className='mt-5'>
                  <Text className="text-sm text-gray-500">Drop</Text>
                  <Text className="text-base font-semibold text-gray-800">
                    {rideData.dropout}
                  </Text>
                </View>

                <View className="flex-row justify-between mt-5">
                  <View>
                    <Text className="text-sm text-gray-500">Duration</Text>
                    <Text className="text-base font-semibold text-gray-800">
                      {rideData.durationText}
                    </Text>
                  </View>

                  <View>
                    <Text className="text-sm text-gray-500">Distance</Text>
                    <Text className="text-base font-semibold text-gray-800">
                      {rideData.distanceText}
                    </Text>
                  </View>
                </View>

              </View>

              {/* Buttons */}
              <View className="flex-row justify-between mt-10">

                <TouchableOpacity
                  onPress={() => { setRidedata(null),hello()}}
                  className="w-[140px] h-12 rounded-xl border border-gray-300 items-center justify-center"
                >
                  <Text className="text-gray-700 text-lg font-semibold">Decline</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={async() => {
                    setAvailable(true);
                    setDetailshow(true);
                    setRouteFetched(false);  // ADD THIS - allows new route to be fetched
                    setRouteCoords([]);       // ADD THIS - clears old route

                    // ✅ Save to database
                  try {
                    const token = await AsyncStorage.getItem('driverToken');
                    await apiFetch('/api/driver/accept', {
                      method: 'POST',
                      headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({
                        driverId: driver.id,
                        rideData: rideData
                      })
                    });
                    console.log('✅ Active ride saved to DB');
                  } catch (err) {
                    console.error('❌ Failed to save active ride:', err);
                  }
                                  
                    socket.emit("rideAccepted", {
                      userId: rideData.userId,
                      driverId: driver.id,
                      drivername: driver.name,
                      numberplate: driver?.numberplate,
                       orderId: rideData.orderId,
                      
                    });
                  }}
                  className="w-[140px] h-12 rounded-xl bg-green-600 items-center justify-center shadow-md"
                >
                  <Text className="text-white text-lg font-semibold">Accept</Text>
                </TouchableOpacity>

              </View>
            </View>
          );


  case 'details':
    if (!detailShow) return null;

    return (
      <View className="self-center mt-6 w-[340px] rounded-2xl bg-white shadow-xl p-5">

        {/* Header */}
        <Text className="text-xl font-bold text-gray-800 mb-4">
          Ride Details
        </Text>

        {/* Info rows */}
        <View className="space-y-3">

          <View>
            <Text className="text-sm text-gray-500">Pickup</Text>
            <Text className="text-base font-semibold text-gray-800">
              {rideData.pickup}
            </Text>
          </View>

          <View>
            <Text className="text-sm text-gray-500 mt-5">Drop</Text>
            <Text className="text-base font-semibold text-gray-800">
              {rideData.dropout}
            </Text>
          </View>

          <View className="flex-row justify-between mt-5">
            <View>
              <Text className="text-sm text-gray-500">Duration</Text>
              <Text className="text-base font-semibold text-gray-800">
                {rideData.durationText}
              </Text>
            </View>

            <View>
              <Text className="text-sm text-gray-500">Distance</Text>
              <Text className="text-base font-semibold text-gray-800">
                {rideData.distanceText}
              </Text>
            </View>
          </View>

          {/* Price highlight */}
          <View className="mt-3 p-3 rounded-xl bg-green-50 flex-row justify-between items-center">
            <Text className="text-sm text-gray-600">Total Price</Text>
            <Text className="text-lg font-bold text-green-700">
              ₹32,000
            </Text>
          </View>

        </View>
      </View>
    );
      case 'location':
         if (!detailShow) return null;
        return (
          <View className='w-[300px] h-[400px] mb-10 p-5 text-center ' >
            <Text className='text-4xl my-10 font-bold  '>Location :</Text>
            
            <View className='flex-row'>
              <View>
                <Text className='text-2xl'>Pickup: </Text>
                 


              </View>

              <View className='ml-5 '>
                <TouchableOpacity disabled={overPickup} className={`h-10 rounded-lg w-[90px] items-center justify-center ${overPickup ? "bg-gray-400" : "bg-green-600"}`}  onPress={() => {
                      //const targetUser = rideData?.userId;
                      socket.emit("sendPickupOTP", { orderId: rideData.orderId });
                    }}>
                  <Text className=" font-semibold">{overPickup ? "Verified" : "Send OTP"}</Text>
                </TouchableOpacity>

               

                 {
                  !overPickup && (
               
                  <>

                     <View className="flex-row ml-2">
                    {pickOtp.map((value, index) => (
                      <TextInput
                        key={index}
                        ref={(el) => (otpRef.current[index] = el)}
                        value={value}
                        onChangeText={(text) => handleChange(text, index)}
                        keyboardType="number-pad"
                        maxLength={1}
                        className="w-12 h-12 mx-1 text-center text-xl border rounded-md"
                      />
                    ))}
                  </View>

                 
                  <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={pickOtp.join("").length !== 4}
                    className={`px-4 py-2 ml-2 rounded ${
                      pickOtp.join("").length !== 4 ? "bg-gray-400" : "bg-blue-600"
                    }`}
                  >
                    <Text className="text-white">Submit</Text>
                  </TouchableOpacity>
                  
                  </>
                  )
                 }

                


              </View>






              
             
            </View>
            <View className='flex-row mt-5'>
                <View>
                   <Text className='text-2xl'>Dropout: </Text>
                </View>

                <View className='ml-5 '>
                    <TouchableOpacity className="h-10 rounded-lg w-[90px] items-center justify-center bg-green-600 ml-2" onPress={() => {
                          //const targetUser = rideData?.userId;
                          socket.emit("sendDropOTP", { orderId: rideData.orderId });
                        }}>
                      <Text className=" font-semibold">Sent otp</Text>
                    </TouchableOpacity>

                  

                    {
                      overPickup && (
                        
                      <>

                        <View className="flex-row ml-2 mt-2">
                        {dropOtp.map((value, index) => (
                          <TextInput
                            key={index}
                            ref={(el) => (dropotpRef.current[index] = el)}
                            value={value}
                            onChangeText={(text) => drophandleChange(text, index)}
                            keyboardType="number-pad"
                            maxLength={1}
                            className="w-12 h-12 mx-1 text-center text-xl border rounded-md"
                          />
                        ))}
                      </View>

                  
                      <TouchableOpacity
                        onPress={drophandleSubmit}
                        disabled={dropOtp.join("").length !== 4}
                        className="h-10 rounded-lg w-[90px] items-center justify-center bg-green-500 mt-2 ml-2 "
                      >
                        <Text className=" font-semibold">Submit</Text>
                      </TouchableOpacity>
                      </>
                      )
                    }

                    


               </View>
            </View>

            
          </View>
        );

      default:
        return null;
    }
  };

  return (
    
    <View style={{ flex: 1 }}>
      <FlatList
        data={sections}
        renderItem={renderSection}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 20 }}
        showsVerticalScrollIndicator={false}
      />


{sleepModalVisible && (
  <View
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: alarmPlaying ? "#8B0000" : "#000",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 999,
      padding: 20,
    }}
  >
    <Text style={{ color: "white", fontSize: 28, marginBottom: 20, textAlign: "center" }}>
      {alarmPlaying ? "🚨 WAKE UP!" : "⚠️ Sleep Check"}
    </Text>
    
    {!alarmPlaying && countdown > 0 && (
      <Text style={{ color: "#FFD700", fontSize: 48, marginBottom: 20 }}>
        {countdown}s
      </Text>
    )}

    {feedbackMessage && (
      <Text 
        style={{ 
          color: feedbackMessage.includes("✅") ? "#27AE60" : 
                 feedbackMessage.includes("🎤") ? "#3498DB" : "#E74C3C",
          fontSize: 18, 
          marginBottom: 20,
          textAlign: "center",
          paddingHorizontal: 20,
        }}
      >
        {feedbackMessage}
      </Text>
    )}

    <Button
      title={
        isProcessing ? "⏳ Processing..." :
        isRecording ? "⏹ Stop Recording" : 
        "🎤 Start Recording"
      }
      onPress={isRecording ? stopRecording : startRecording}
      color={alarmPlaying ? "#E74C3C" : "#27AE60"}
      disabled={isProcessing}
    />

    <Text style={{ color: "#999", fontSize: 14, marginTop: 20, textAlign: "center" }}>
      Say "namaste driver" to continue driving
    </Text>
  </View>
)}



  </View>
)}
    

    


export default Order