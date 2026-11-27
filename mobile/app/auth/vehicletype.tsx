import { images } from '@/constants/images';
import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useDriverRegistration } from '../context/DriverRegistrationContext';
import { useRouter } from 'expo-router';



type SelectedVehicle = {
  id: string;
  label: string;
  capacity: number;
};


const vehicletype = () => {

   const [selectedVehicle, setSelectedVehicle] =useState<SelectedVehicle | null>(null);
     const {driverData, setDriverData } = useDriverRegistration()
      const router = useRouter();

    const vehicle=[

        {
            label:'LCV',
            id:"three_auto",
            capacity:0.7,
            image:images.three_auto
            

        },
        {
            label:'LCV',
            id:"tata_ace",
            capacity:1.2,
            image:images.tata_ace

        },
        {
            label:'LCV', 
            id:"bolero",
            capacity:2,
           
            image:images.bolero

        },
        {
            label:'LCV',
            id:"insulated_van",
            capacity:3,
            
            image:images.insulated_van,
            cold:'yes'

        },
        {
            label:'MCV',
            id:"tractor",
            capacity:10,
           
            image:images.tractor

        },
        {
            label:'MCV',
             id:"eicher",
            capacity:7.5,
            
            image:images.eicher

        },
        {
            label:'MCV',
             id:"lorry",
            capacity:10,
           
            image:images.mcv

        },
        {
            label:'HCV',
             id:"reefer",
            capacity:20,
            
            image:images.reefer,
            cold:'yes'

        },
        {
            label:'HCV',
             id:"prima",
            capacity:40,
            
            image:images.prima

        }
        
    ]

    const submit=async ()=>{
         if (!selectedVehicle) {
        alert("Please select a vehicle");
        return;
        }
        setDriverData(prev => ({
            ...prev,
            vehicle:{
                ...prev.vehicle,
                category: selectedVehicle.label,
                capacityTon: selectedVehicle.capacity,
                
            }
            
            }));

            router.push('/auth/success')



         


    }






  return (
 
            <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
            <ScrollView
                contentContainerStyle={{ padding: 16 }}
                keyboardShouldPersistTaps="handled"
            >
                <Text className='text-2xl font-bold text-center p-3 bg-primary rounded-lg color-white'>Select your category</Text>
                   <View className="flex-row flex-wrap mt-6">
                        {vehicle.map((item, index) => {
                            const isSelected = selectedVehicle?.id === item.id;

                            return (
                            <TouchableOpacity
                                key={index}
                                activeOpacity={0.8}
                            onPress={() =>
                                    setSelectedVehicle({
                                        id: item.id,
                                        label: item.label,
                                        capacity:item.capacity
                                    })
                                }
                                className={`w-1/2 p-2`}
                            >
                                <View
                                className={`border-2 rounded-xl p-3 ${
                                    isSelected
                                    ? 'border-primary bg-primary/10'
                                    : 'border-gray-300'
                                }`}
                                >
                                <Image
                                    source={item.image}
                                    className="w-full h-24"
                                    resizeMode="contain"
                                />

                                <View className="flex-row justify-between mt-2 items-center">
                                        <Text className="text-lg font-bold">
                                        {item.label}
                                        </Text>
                                        <Text className="text-sm text-gray-600">
                                        {item.capacity} ton
                                        </Text>
                                </View>

                                {item.cold === 'yes' && (
                                    <Text className="text-xs text-blue-600 mt-1">
                                    ❄ Cold
                                    </Text>
                                )}
                                </View>
                            </TouchableOpacity>
                            );
                        })}
                  </View>

        {/* Debug / Preview selected */}
        {selectedVehicle && (
          <View className="mt-6 p-4 border rounded-lg">
            <Text className="text-lg font-bold">Selected:</Text>
            <Text>Category: {selectedVehicle.label}</Text>
            <Text>Capacity: {selectedVehicle.capacity}</Text>
            <Text>Item: {selectedVehicle.id}</Text>
          </View>
        )}

         <TouchableOpacity onPress={submit} className="bg-primary h-14 rounded-lg flex items-center justify-center mt-5 mb-5  w-full">
                  <Text className="text-white text-2xl font-semibold">
                    submit
                  </Text>
                </TouchableOpacity>
                
                




            </ScrollView>
            </KeyboardAvoidingView>
    );
};


export default vehicletype