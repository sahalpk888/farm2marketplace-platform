import React, { useState } from 'react';
import { Text, View, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiFetch } from '../utils/api';

const History = () => {
  const { driver } = useAuth();
  const [loading, setLoading] = useState(false);
  const [totalRides, setTotalRides] = useState(0);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [rides, setRides] = useState([]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
       const token = await AsyncStorage.getItem("driverToken");

    const response = await apiFetch(
      "/api/driver/driverhistory",
      {
        headers: {
          Authorization: `Bearer ${token}`, // ✅ REQUIRED
        },
      }
    );
     const data = await response.json();
   

      if (data.success) {
        setTotalRides(data.totalRides);
        setTotalEarnings(data.totalEarnings);
        setRides(data.rides);
      }
    } catch (err) {
      console.error('Error:', err);
    }
    setLoading(false);
  };

  return (
    <View className="flex-1 bg-gray-100">
      {/* Stats */}
      <View className="flex-row flex-wrap justify-around px-4 pt-6">
        <View className="w-[180px] rounded-3xl h-[150px] bg-gray-500 justify-center items-center mt-5">
          <Text className="text-xl font-bold text-yellow-300 mb-2">
            Total Deliveries
          </Text>
          <Text className="text-4xl font-bold text-green-500">
            {totalRides}
          </Text>
        </View>

        <View className="w-[180px] rounded-3xl h-[150px] bg-gray-500 justify-center items-center mt-5">
          <Text className="text-xl font-bold text-yellow-300 mb-2">
            Total Earnings
          </Text>
          <Text className="text-3xl font-bold text-green-500">
            ₹{totalEarnings.toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Refresh Button */}
      <TouchableOpacity
        onPress={fetchHistory}
        disabled={loading}
        className="mx-4 mt-6 bg-blue-600 rounded-xl py-3 items-center"
      >
        <Text className="text-white text-lg font-semibold">
          {loading ? 'Loading...' : '🔄 Refresh'}
        </Text>
      </TouchableOpacity>

      {/* Rides List */}
      {loading && (
        <ActivityIndicator size="large" color="#3b82f6" className="mt-10" />
      )}

      {!loading && rides.length === 0 && (
        <Text className="text-center text-gray-500 text-lg mt-10">
          No rides yet. Tap refresh after completing rides.
        </Text>
      )}

      {!loading && rides.length > 0 && (
        <FlatList
          data={rides}
          className="mt-4"
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View className="bg-white rounded-2xl p-4 mx-4 mb-4">
              <View className="flex-row justify-between mb-2">
                <Text className="text-lg font-bold">#{item.orderId}</Text>
                <Text className="text-xl font-bold text-green-600">
                  ₹{item.fare.toLocaleString()}
                </Text>
              </View>

              <Text className="text-sm text-gray-600 mt-1">
                📍 {item.pickup}
              </Text>
              <Text className="text-sm text-gray-600 mt-1">
                🏁 {item.dropout}
              </Text>

              <View className="flex-row justify-between mt-3">
                <Text className="text-sm text-gray-500">
                  {item.distance}
                </Text>
                <Text className="text-sm text-gray-500">
                  {item.duration}
                </Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
};

export default History;