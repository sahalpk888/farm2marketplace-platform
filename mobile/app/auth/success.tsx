import { useState } from "react";
import {
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import { useDriverRegistration } from "../context/DriverRegistrationContext";
import { useRouter } from "expo-router";
import { apiFetch } from "../utils/api";

const Success = () => {
  const { driverData } = useDriverRegistration();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const submitRegistration = async () => {
    setLoading(true);

    try {
      const res = await apiFetch(
        "/api/driver/driverregisternew",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(driverData),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        alert(`❌ ${data.message || "Registration failed"}`);
        return;
      }

      alert(`✅ Registration successful! Driver ID: ${data.driver?.driverId}`);
      //router.replace("/auth/login");
      router.replace("/(tabs)");
    } catch (err) {
      alert("❌ Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-gray-100 justify-center items-center px-6">
      
      <View className="w-full bg-white rounded-2xl p-6 shadow-md">
        
        <Text className="text-2xl font-semibold text-gray-800 mb-2">
          Complete Registration
        </Text>

        

        <TouchableOpacity
          onPress={submitRegistration}
          disabled={loading}
          activeOpacity={0.85}
          className={`py-4 rounded-xl items-center ${
            loading ? "bg-blue-300" : "bg-blue-600"
          }`}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white text-base font-semibold">
              Submit Registration
            </Text>
          )}
        </TouchableOpacity>

      </View>
    </View>
  );
};

export default Success;































/* import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useDriverRegistration } from "../context/DriverRegistrationContext";
import { useRouter } from "expo-router";

const Success = () => {
  const { driverData, setDriverData } = useDriverRegistration();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const submitRegistration = async () => {
    setLoading(true);
    
    try {
      console.log("📤 Sending registration data...");
      
      const res = await fetch("http://10.117.202.227:4000/api/driver/driverregisternew", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(driverData),
      });

      const data = await res.json();
      
      console.log("📥 Server response:", data);

      if (!res.ok) {
        alert(`❌ ${data.message || "Registration failed"}`);
        return;
      }

      alert(`✅ Registration successful! Driver ID: ${data.driver?.driverId}`);
      router.replace("/auth/login");
      
    } catch (err) {
      console.error("Registration error:", err);
      alert("❌ Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
      <TouchableOpacity
        onPress={submitRegistration}  
        disabled={loading}
        className='items-center mt-5 w-[200px] h-[200px]'
      >
        <Text className='text-xl color-blue-700'>
          {loading ? "Submitting..." : "Submit"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default Success
 */