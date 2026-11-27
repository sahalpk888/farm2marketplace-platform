import { useRouter } from 'expo-router'
import React, { useState } from 'react'
import { Text, TextInput, TouchableOpacity, View } from 'react-native'
import { useDriverRegistration } from '../context/DriverRegistrationContext'

const Signup = () => {
  const router = useRouter()
  const [fullName, setFullName] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
  const {driverData, setDriverData } = useDriverRegistration()

  const handlenext=()=>{
            if (!fullName || !email || !password) {
            alert("Please fill all fields");
            return;
          }

          // save to context
              setDriverData(prev => ({
                ...prev,
                fullName,
                email,
                password,
              }));
              router.push('/auth/ocr')
        


  }

 

  return (
    <View className="flex-1 justify-center px-6">

      {/* Title */}
      <Text className="text-4xl text-center mb-8">Sign Up</Text>

      {/* Form Container */}
      <View className="self-center w-full max-w-[300px]">

        {/* Name */}
        <Text className="text-2xl mb-1">Full Name</Text>
        <TextInput
          placeholder="John Doe"
          value={fullName}
          onChangeText={setFullName}
          className="border-2 rounded-lg px-4 py-3 mb-4"
        />

        {/* Email */}
        <Text className="text-2xl mb-1">Email</Text>
        <TextInput
          placeholder="john@gmail.com"
         value={email}
          onChangeText={setEmail}
          className="border-2 rounded-lg px-4 py-3 mb-4"
        />

        {/* Password */}
        <Text className="text-2xl mb-1">Password</Text>
        <TextInput
          secureTextEntry
         value={password}
          onChangeText={setPassword}
          className="border-2 rounded-lg px-4 py-3 mb-6"
        />

        {/* Signup Button */}
        <TouchableOpacity
          onPress={handlenext}
          className="bg-primary h-14 rounded-lg flex items-center justify-center self-end  w-20">
          <Text className="text-white text-2xl font-semibold">
            Next
          </Text>
        </TouchableOpacity>

        {/* Login Link */}
        <TouchableOpacity
          className="mt-4"
          onPress={() => router.back()}
        >
          <Text className="text-center color-blue-800">
            Already have an account? sign-in
          </Text>
        </TouchableOpacity>

      </View>
    </View>
  )
}

export default Signup
