import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from '../context/authContext';
import { useAppContext } from '../context/appcontext';
import { apiFetch } from '../utils/api';

const Login = () => {
    const router = useRouter();
    const[form,setform]=useState({
      email:'',
      password:''
    })
    const { login } = useAuth();
   

  

     const handleSubmit=async()=>{ 
          
            try{
             

            const resp = await apiFetch("/api/driver/driverlogin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
            });

            const data= await resp.json()

            if (!resp.ok || !data.success) {
              Alert.alert("Error", data.message || "Login failed");
              return;
            }
             await login(data.token);
          
            Alert.alert("Success", "Login successful");
            console.log("👤 Driver:", data.driver);

          setform({ email: "", password: "" });
                    
    
    
    
    
                     
                
    
    
            }catch(err){
                console.error(err)
            
                Alert.alert("Error", "Something went wrong");
            }
        }

    


  return (
    <View className='flex-1 justify-center px-6'>
      <Text className='text-4xl text-center mb-8 font-bold bg-primary'>Login</Text>

      <View className='self-center w-full max-w-[300px]'>
          <Text className='text-2xl '>Email</Text>
            <TextInput  value={form.email}   onChangeText={(text) =>setform((prev) => ({ ...prev, email: text }))}  placeholder='john@gmail.com' className='border-2 rounded-lg px-4 py-3 mb-4'/>

            <Text className='text-2xl '>Password</Text>
            <TextInput  value={form.password}   onChangeText={(text) =>setform((prev) => ({ ...prev, password: text }))}  className='border-2 rounded-lg px-4 py-3 mb-4'/>

            <TouchableOpacity onPress={handleSubmit} className='bg-primary h-14 rounded-lg flex items-center justify-center'>
                <Text className='color-white  text-2xl'>Login</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/auth/signup')}  className='items-center mt-5'>
                <Text className='text-xl color-blue-700'>No account? signup</Text>
            </TouchableOpacity>
        </View>
    </View>
  )
}

export default Login