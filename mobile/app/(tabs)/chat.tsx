import React, { useEffect, useState } from 'react'
import { Alert, Text, TouchableOpacity, View } from 'react-native'
import { apiFetch } from '../utils/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/authContext';
import { useAppContext } from '../context/appcontext';
import DriverChat from '../component/DriverChat';

const Chat = () => {

   const { rideData } = useAppContext();
   
  
    // ✅ condition BEFORE return
  if (!rideData || !rideData.orderId) {
    return <Text>No active order</Text>;
  }

  return <DriverChat />;


}

export default Chat