
import { useRouter } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { Text, TextInput, TouchableOpacity, View } from 'react-native'
import { useDriverRegistration } from '../context/DriverRegistrationContext'
import { useAppContext } from '../context/appcontext'

const ocrpage = () => {
    const {driverData, setDriverData } = useDriverRegistration()
    const {ocrdata,setOcrdata } = useAppContext()
    

      const [address, setAddress] = useState("")
      const [licenseNumber, setLicenseNumber] = useState("")
      const [dob, setDob] = useState("")
      const [name, setName] = useState("")
      const[bloodGroup,setbloodGroup]=useState("")
      const[licenseType,setLicensetype]=useState("")
      const [doi, setDoi] = useState("")   // 👈 add this state
   
   

    const router=useRouter()

    const next=()=>{

      
             setDriverData(prev => ({
                ...prev,
                license: {
                    ...prev.license,
                            
                    number: licenseNumber,
                    doi: doi,
                    dob: dob,
                    address: address,
                    bloodGroup:bloodGroup,
                    licenseType:licenseType
                },
                }));
        
        router.push('/auth/truckplate')
    }

     /* useEffect(() => {
          if (ocrdata) {
          
              setAddress(ocrdata.address || "")
              setLicenseNumber(ocrdata.licenseNumber || "")
              setDob(ocrdata.dob || "") // Changed from dob
              setName(ocrdata.name)
              
              
              
             
          }
      }, [ocrdata]) */


       // ✅ ADD useEffect HERE
  useEffect(() => {
    if (ocrdata) {
      setAddress(ocrdata.address || "")
      setLicenseNumber(ocrdata.licenseNumber || "")
      setDob(ocrdata.dob || "")
      setName(ocrdata.name || "")
      setbloodGroup(ocrdata.bloodGroup || "")
      setLicensetype(ocrdata.licenseType || "")
      setDoi(ocrdata.doi || "")
    }
  }, [ocrdata])

  return (
    <View className='flex-1 justify-center'>
      <Text className='self-center text-3xl mt-5 color-primary font-bold'>Details</Text>

      <View className='flex-row flex-wrap'>

         <View className="w-1/2 p-2">
            <Text className="text-xl mb-1">Full name</Text>
            <TextInput
                placeholder="John Doe"
                className="border-2 rounded px-2 py-1"
                value={name} onChangeText={setName}
              
            />
        </View>

        <View className="w-1/2 p-2">
            <Text className="text-xl mb-1">Email</Text>
            <TextInput
                placeholder="john@gmail.com"
                className="border-2 rounded px-2 py-1"
                value={driverData.email}
            />
        </View>

        <View className="w-1/2 p-2">
            <Text className="text-xl mb-1">License Number</Text>
            <TextInput
                placeholder="KL20110998766"
                className="border-2 rounded px-2 py-1"
                value={licenseNumber} onChangeText={setLicenseNumber}
            />
        </View>
        <View className="w-1/2 p-2">
            <Text className="text-xl mb-1">DOI</Text>
            <TextInput
                placeholder="12/2/11"
                className="border-2 rounded px-2 py-1"
                value={doi}
                onChangeText={setDoi}
            />
        </View>
        <View className="w-1/2 p-2">
            <Text className="text-xl mb-1">Address</Text>
            <TextInput 
                placeholder="no.6/street vv nagar,pucherry,india"
                className="border-2 rounded px-2 py-1"
                value={address} onChangeText={setAddress}
            />
            
            
        </View>
        <View className="w-1/2 p-2">
            <Text className="text-xl mb-1">DOB</Text>
            <TextInput
                placeholder="11/2/1993"
                className="border-2 rounded px-2 py-1"
                 value={dob} onChangeText={setDob}
            />
        </View>
        <View className="w-1/2 p-2">
            <Text className="text-xl mb-1">License Type</Text>
            <TextInput
                placeholder="LMV"
                className="border-2 rounded px-2 py-1"
                value={licenseType} onChangeText={setLicensetype}
            />
        </View>
        <View className="w-1/2 p-2">
            <Text className="text-xl mb-1">Blood Group</Text>
            <TextInput
                placeholder="O+"
                className="border-2 rounded px-2 py-1"
                 value={bloodGroup} onChangeText={setbloodGroup}
            />
        </View>
      
       

        
      </View>
        <TouchableOpacity onPress={next}  className="self-center bg-primary h-14 rounded-lg mt-5  w-[300px] items-center justify-center   ">
                  <Text  className="text-white text-2xl font-semibold">
                    Next
                  </Text>
        </TouchableOpacity>



    </View>
  )
}

export default ocrpage 