import { icons } from '@/constants/icons'
import * as ImagePicker from 'expo-image-picker'
import { router } from 'expo-router'
import React, { useState } from 'react'
import { Image, Text, TouchableOpacity, View } from 'react-native'
import { useAppContext } from '../context/appcontext'
import { useDriverRegistration } from '../context/DriverRegistrationContext'
import { apiFetch } from '../utils/api'

const truckplate = () => {
  const { plateuri, setPlateuri, setPlatedata,ocrdata,setOcrdata } = useAppContext()
  const [error, setError] = useState('')
 const {driverData, setDriverData } = useDriverRegistration()
 const [imageBase64, setImageBase64] = useState<string | null>(null);
  
 

  const pickImage = async () => {
          setError('')
  
          const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 1,
          base64: true, 
          })
  
          if (!result.canceled) {
          setPlateuri(result.assets[0].uri)
          setImageBase64(result.assets[0].base64 as string);
          
          }
   }
    const reset=()=>{
        setPlateuri(null);
        setPlatedata(null) 

    }

    const handle=async () => {
  if (!plateuri || !imageBase64) {
    alert("Please upload license image");
    return;
  }

  try {
    // 1️⃣ Call OCR
    const rawText = await performOCR();
    if (!rawText) return;

    // 2️⃣ Parse OCR text (use your existing parser)
    const parsed = parseNumberPlateText(rawText);

    // 3️⃣ Save to DriverRegistrationContext
    setDriverData(prev => ({
      ...prev,
      license: {
        ...prev.license,
      },
      vehicle:{
        ...prev.vehicle,
         numberPlatePhotoUrl: plateuri,
         numberplate:parsed.numberPlate,
         photoBase64: `data:image/jpeg;base64,${imageBase64}`
      }
     
    }));

    // 4️⃣ Go to next screen
    router.push("/auth/vehicletype");

  } catch (err) {
    console.error(err);
    alert("OCR failed");
  }
  
}

    const performOCR = async () => {
        if (!imageBase64) {
            alert("No image to process");
            return;
        }

        try {
            const resp = await apiFetch("/api/driver/ocr", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                image: `data:image/jpeg;base64,${imageBase64}`,
            }),
            });

            if (!resp.ok) throw new Error("OCR failed");

            const data = await resp.json();

             const parsed = parseNumberPlateText(data.text || data || "")

            // Store globally in context (including preview)
            setOcrdata({
                ...parsed,
                
            })

           

            return data.text; // 👈 RAW OCR TEXT
        } catch (err) {
            console.error(err);
            alert("OCR error");
        }
        };
        const parseNumberPlateText = (raw: string) => {
          const text = raw
            .replace(/\r/g, "")
            .replace(/\n/g, " ")
            .toUpperCase();

          // Indian vehicle number plate regex
          const numberPlateMatch = text.match(
            /\b([A-Z]{2}[-\s]?\d{1,2}[-\s]?[A-Z]{1,2}[-\s]?\d{3,4})\b/
          );

          const numberPlate = numberPlateMatch
            ? numberPlateMatch[1].replace(/\s|-/g, "")
            : "";

          return {
            numberPlate,
          };
        };


       

    

  

  

  return (
    <View className='flex-1 '>
          <View className='w-full  '>
             <Text className='text-2xl py-10 color-white bg-primary text-center'>Upload your Truck Number Plate</Text>
          </View>
    
          <View className='w-[300px] h-[500px] mt-[100px] mx-5  items-center justify-center self-center border-2 border-dashed border-gray-900'>
           

                       {
                        !plateuri?(
                          <>
                             <Image className='size-20' tintColor="black" source={icons.upload_icon} />
                              <TouchableOpacity onPress={pickImage}   className='items-center mt-5'>
                                      <Text className='text-xl color-white bg-primary p-3 rounded-md'>Upload here</Text>
                              </TouchableOpacity>
                          
                          </>

                        ):(
                          <>
                          <Image
                              source={{ uri: plateuri }}
                              className="w-[200px] h-[180px] rounded-md mb-6"
                               resizeMode="cover"
                           />
                          
                          <View className="flex-row gap-6">
                              <TouchableOpacity  onPress={reset}   className='items-center mt-5'>
                                      <Text className='text-xl color-white bg-red-600 p-3 rounded-md'>Reset</Text>
                              </TouchableOpacity>
                            
                              <TouchableOpacity  onPress={handle}   className='items-center mt-5'>
                                    <Text className='text-xl color-white bg-blue-600 p-3 px-4 rounded-md'>Next</Text>
                              </TouchableOpacity>
                          </View>
                                
                          
                          
                          
                          </>

                        )
                       }
    
            </View> 
    </View>
  )
}

export default truckplate