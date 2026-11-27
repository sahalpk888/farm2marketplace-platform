


import { icons } from '@/constants/icons'
import * as ImagePicker from 'expo-image-picker'
import { useRouter } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { Image, Text, TouchableOpacity, View } from 'react-native'
import { useAppContext } from '../context/appcontext'
import { useDriverRegistration } from '../context/DriverRegistrationContext'
import { ActivityIndicator } from "react-native";
import { apiFetch } from '../utils/api'

const Ocr = () => {

  
  

    const {driverData, setDriverData } = useDriverRegistration()
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    //const [imageUri, setImageUri] = useState<string | null>(null)
     const { imageUri, setImageUri, setExtractedData,setOcrdata } = useAppContext()
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false);
    const router = useRouter();
   
     

    const pickImage = async () => {
        setError('')

        const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 1,
        base64: true, 
        })

        if (!result.canceled) {
        setImageUri(result.assets[0].uri);
         setImageBase64(result.assets[0].base64 as string); // 👈 ADD THIS
        
        }
    }

    const reset=()=>{
       setImageUri(null);
    setImageBase64(null);
    setExtractedData(null);
    }

    /* const handle=async () => {
  if (!imageUri || !imageBase64) {
    alert("Please upload license image");
    return;
  }

  try {
    // 1️⃣ Call OCR
    const rawText = await performOCR();
    if (!rawText) return;

    // 2️⃣ Parse OCR text (use your existing parser)
    const parsed = parseLicenseText(rawText);

    // 3️⃣ Save to DriverRegistrationContext
    setDriverData(prev => ({
      ...prev,
      license: {
        ...prev.license,
        photoUrl: imageUri,              // image preview
         photoBase64: `data:image/jpeg;base64,${imageBase64}`
        //number: parsed.licenseNumber,
        //dob: parsed.dob,
       
        //address: parsed.address,
      },
    }));

    // 4️⃣ Go to next screen
    router.push("/auth/ocrpage");
    setImageUri(null)
    setImageBase64(null)

  } catch (err) {
    console.error(err);
    alert("OCR failed");
  }
  
    
} */

const handle = async () => {
  if (!imageUri || !imageBase64) {
    alert("Please upload license image");
    return;
  }

  try {
    setLoading(true); // 🔥 START LOADING

    const rawText = await performOCR();
    if (!rawText) return;

    const parsed = parseLicenseText(rawText);

    setDriverData(prev => ({
      ...prev,
      license: {
        ...prev.license,
        photoUrl: imageUri,
        photoBase64: `data:image/jpeg;base64,${imageBase64}`,
      },
    }));

    router.push("/auth/ocrpage");

    setImageUri(null);
    setImageBase64(null);

  } catch (err) {
    console.error(err);
    alert("OCR failed");
  } finally {
    setLoading(false); // 🔥 STOP LOADING
  }
};

    const performOCR = async () => {
        if (!imageBase64) {
            alert("No image to process");
            return;
        }
         /// 10.96.85.227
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
            console.log("RAW OCR TEXT:\n", data.text);

             const parsed = parseLicenseText(data.text || data || "")
             

            // Store globally in context (including preview)
            setOcrdata({
                ...parsed,
                
            })

            router.push("/auth/ocrpage")

            return data.text; // 👈 RAW OCR TEXT
        } catch (err) {
            console.error(err);
            alert("OCR error");
        }
        };

      /*  const parseLicenseText = (raw: string) => {
          const text = raw.replace(/\r/g, "").replace(/\n+/g, "\n").trim();

          // 🔹 LICENSE NUMBER (Multiple formats)
          const licensePatterns = [
            /[A-Z]{2}\d{2}\s?\d{11,14}/,         // KA01 20180033018
            /[A-Z]{2}\d{2}\s?\d{7,}/,            // WB23 20150223071
            /DL[-\s]?\d+\/?\d*\/?\d*/          // DL-0430/0/40
           /* /[A-Z]{2}\d{2}\s?\d{8,}/              // TN54 20080001214
          ];

          let licenseNumber = "";
          for (let pattern of licensePatterns) {
            const match = text.match(pattern);
            if (match) {
              licenseNumber = match[0];
              break;
            }
          }

          // 🔹 DOB (handles multiple formats)
          const dobMatch =
            text.match(/Date of Birth[:\s]*([0-9\-\/]{8,10})/i) ||
            text.match(/D\.O\.B[:\s]*([0-9\/\-]{8,10})/i) ||
            text.match(/\b([0-9]{2}\/[0-9]{2}\/[0-9]{4})\b/);

          const dob = dobMatch ? dobMatch[1] : "";

          // 🔹 NAME (multiple possible placements)
          const nameMatch =
            text.match(/Name[:\s]*([A-Z\s]{3,})/i) ||
            text.match(/\n([A-Z]{3,}\s[A-Z\s]+)/);

          const name = nameMatch ? nameMatch[1].trim() : "";

          // 🔹 BLOOD GROUP
          const bloodMatch =
            text.match(/Blood Group[:\s]*([A-Z+-]+)/i) ||
            text.match(/B\.G\.[:\s]*([A-Z0-9+-]+)/i);

          const bloodGroup = bloodMatch ? bloodMatch[1] : "";

          // 🔹 VEHICLE CLASS (LMV, MCWG etc)
          const vehicleMatch =
            text.match(/COV[:\s]*([A-Z,\s]+)/i) ||
            text.match(/Vehicle Class[:\s]*([A-Z,\s]+)/i);

          const licenseType = vehicleMatch ? vehicleMatch[1].trim() : "";

          // 🔹 ADDRESS (capture after "Address")
          const addressMatch = text.match(
            /Address[:\s]*([\s\S]*?)(?:VALID|Sign|Licensing|$)/i
          );

          const address = addressMatch
            ? addressMatch[1].replace(/\n/g, " ").replace(/\s+/g, " ").trim()
            : "";

          return {
            licenseNumber,
            name,
            dob,
            address,
            bloodGroup,
            licenseType,
          };
        }; */
       const parseLicenseText = (raw: string) => {

  const text = raw
    .toUpperCase()
    .replace(/\r/g, "")
    .replace(/\n+/g, "\n")
    .trim();

  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);

  // -------------------
  // LICENSE NUMBER
  // -------------------
  const licensePatterns = [
    /[A-Z]{2}\d{2}\s?\d{11,14}/,
    /[A-Z]{2}\d{2}\s?\d{7,}/,
    /DL[-\s]?\d+\/?\d*\/?\d*/,
    /[A-Z]{2}\d{2}\s?\d{8,}/
  ];

  let licenseNumber = "";

  for (let pattern of licensePatterns) {
    const match = text.match(pattern);
    if (match) {
      licenseNumber = match[0];
      break;
    }
  }

  // -------------------
  // NAME (avoid "Holder")
  // -------------------


  let name = "";

// if "NAME:" exists → take the line after it
const nameIndex = lines.findIndex(l => l.includes("NAME"));

if (nameIndex !== -1 && lines[nameIndex + 2]) {
  name = lines[nameIndex + 2]; // skip "Holder's Signature"
} else {
  for (let line of lines) {
    if (
      /^[A-Z\s]{5,}$/.test(line) &&
      !line.includes("GOVERNMENT") &&
      !line.includes("INDIA") &&
      !line.includes("LICENCE") &&
      !line.includes("DRIVING") &&
      !line.includes("ISSUED") &&
      !line.includes("SIGNATURE")
    ) {
      name = line;
      break;
    }
  }
}

  // -------------------
  // DOB
  // -------------------
  const dobMatch =
    text.match(/DATE OF BIRTH[:\s]*([0-9\/\-]{8,10})/) ||
    text.match(/DOB[:\s]*([0-9\/\-]{8,10})/) ||
    text.match(/\b([0-9]{2}\/[0-9]{2}\/[0-9]{4})\b/);

  const dob = dobMatch ? dobMatch[1] : "";

  // -------------------
  // DOI (DATE OF ISSUE)
  // -------------------
  let doi = "";

const doiMatch =
  text.match(/DATE OF ISSUE[:\s]*([0-9\/\-]{8,10})/) ||
  text.match(/DOI[:\s]*([0-9\/\-]{8,10})/) ||
  text.match(/ISSUE DATE[:\s]*([0-9\/\-]{8,10})/);

if (doiMatch) {
  doi = doiMatch[1];
} else {
  // Sometimes date is on next line
  const issueIndex = lines.findIndex(l => l.includes("ISSUE DATE"));
  if (issueIndex !== -1 && lines[issueIndex + 1]) {
    doi = lines[issueIndex + 1];
  }
}
  // -------------------
  // BLOOD GROUP
  // -------------------
  const bloodMatch =
    text.match(/BLOOD GROUP[:\s]*([A-Z0-9+-]+)/) ||
    text.match(/\b(A|B|AB|O)[+-]\b/);

  const bloodGroup = bloodMatch ? bloodMatch[1] : "";

  // -------------------
  // VEHICLE CLASS
  // -------------------
  const vehicleMatch =
    text.match(/COV[:\s]*([A-Z,\s]+)/) ||
    text.match(/VEHICLE CLASS[:\s]*([A-Z,\s]+)/) ||
    text.match(/\b(LMV|MCWG|MCWOG|MCWG|MC|TRANS|TR)\b/);

  const licenseType = vehicleMatch ? vehicleMatch[1].trim() : "";

  // -------------------
  // ADDRESS
  // -------------------
  const addressMatch = text.match(
    /ADDRESS[:\s]*([\s\S]*?)(?:VALID|SIGN|LICENSING|DOB|$)/
  );

  const address = addressMatch
    ? addressMatch[1]
        .replace(/\n/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";

  return {
    licenseNumber,
    name,
    dob,
    doi,
    address,
    bloodGroup,
    licenseType
  };
};




  return (
    <View className='flex-1 '>
      <View className='w-full  '>
         <Text className='text-2xl py-10 color-white bg-blue-700 text-center'>Upload your Driving License</Text>
      </View>

      <View className='w-[300px] h-[500px] mt-[100px] mx-5  items-center justify-center self-center border-2 border-dashed border-gray-900'>
       
        {
            !imageUri?(
                <>
                    <Image className='size-20' tintColor="black" source={icons.upload_icon} />
                    <TouchableOpacity onPress={pickImage}  className='items-center mt-5'>
                            <Text className='text-xl color-white bg-blue-600 p-3 rounded-md'>Upload here</Text>
                    </TouchableOpacity>


                
                
                </>

            ):(
                <>

                   <Image
                    source={{ uri: imageUri }}
                    className="w-[200px] h-[180px] rounded-md mb-6"
                    resizeMode="cover"
                    />

                    <View className="flex-row gap-6">
                        <TouchableOpacity  onPress={reset}   className='items-center mt-5'>
                            <Text className='text-xl color-white bg-red-600 p-3 rounded-md'>Reset</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={handle}
                          disabled={loading}
                          className="items-center mt-5"
                        >
                          <View className="bg-blue-600 p-3 px-4 rounded-md flex-row items-center">
                            {loading ? (
                              <>
                                <ActivityIndicator size="small" color="#fff" />
                                <Text className="text-white ml-2 text-xl">Processing...</Text>
                              </>
                            ) : (
                              <Text className="text-xl color-white">Next</Text>
                            )}
                          </View>
                        </TouchableOpacity>



                    </View>


                
                
                </>

            )
        }


      </View>
    </View>
  )
}

export default Ocr






























/* import { icons } from '@/constants/icons'
import * as ImagePicker from 'expo-image-picker'
import { useRouter } from 'expo-router'
import React, { useState } from 'react'
import { Image, Text, TouchableOpacity, View } from 'react-native'
import { useAppContext } from '../context/appcontext'
import { useDriverRegistration } from '../context/DriverRegistrationContext'

const Ocr = () => {

  
  

    const {driverData, setDriverData } = useDriverRegistration()
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    //const [imageUri, setImageUri] = useState<string | null>(null)
     const { imageUri, setImageUri, setExtractedData,setOcrdata } = useAppContext()
    const [error, setError] = useState('')
    const router = useRouter();

     

    const pickImage = async () => {
        setError('')

        const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 1,
        base64: true, 
        })

        if (!result.canceled) {
        setImageUri(result.assets[0].uri);
         setImageBase64(result.assets[0].base64 as string); // 👈 ADD THIS
        
        }
    }

    const reset=()=>{
       setImageUri(null);
    setImageBase64(null);
    setExtractedData(null);
    }

    const handle=async () => {
  if (!imageUri || !imageBase64) {
    alert("Please upload license image");
    return;
  }

  try {
    // 1️⃣ Call OCR
    const rawText = await performOCR();
    if (!rawText) return;

    // 2️⃣ Parse OCR text (use your existing parser)
    const parsed = parseLicenseText(rawText);

    // 3️⃣ Save to DriverRegistrationContext
    setDriverData(prev => ({
      ...prev,
      license: {
        ...prev.license,
        photoUrl: imageUri,              // image preview
         photoBase64: `data:image/jpeg;base64,${imageBase64}`
        //number: parsed.licenseNumber,
        //dob: parsed.dob,
       
        //address: parsed.address,
      },
    }));

    // 4️⃣ Go to next screen
    router.push("/auth/ocrpage");
    setImageUri(null)
    setImageBase64(null)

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
         /// 10.96.85.227
        try {
            const resp = await fetch("http://10.117.202.227:4000/api/driver/ocr", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                image: `data:image/jpeg;base64,${imageBase64}`,
            }),
            });

            if (!resp.ok) throw new Error("OCR failed");

            const data = await resp.json();

             const parsed = parseLicenseText(data.text || data || "")

            // Store globally in context (including preview)
            setOcrdata({
                ...parsed,
                
            })

            router.push("/auth/ocrpage")

            return data.text; // 👈 RAW OCR TEXT
        } catch (err) {
            console.error(err);
            alert("OCR error");
        }
        };

       const parseLicenseText = (raw: string) => {
          const text = raw.replace(/\r/g, "").trim();
          console.log(text)

          // LICENSE NUMBER
          const licenseNumber =
            text.match(/DL[-\s]?\d{13,}/i)?.[0] || "";

          // DOB
          const dob =
            text.match(/DOB[:\s]*\n*([0-9]{2}\/[0-9]{2}\/[0-9]{4})/i)?.[1] || "";

          // NAME (line after license number)
          const nameMatch = text.match(
            /DL[-\s]?\d{13,}\s*:?\s*\n*([A-Z ]+)/i
          );
          const name = nameMatch?.[1]?.trim() || "";

          // ADDRESS (multi-line until PIN or Issue Date)
          const addressMatch = text.match(
            /Address[:\s]*([\s\S]*?)(?:Issue Date|Validity|Date of Issue|$)/i
          );

          const address = addressMatch?.[1]
            ?.replace(/\n+/g, " ")
            ?.replace(/\s+/g, " ")
            ?.trim() || "";

          return {
            licenseNumber,
            name,
            dob,
            address,
          };
        };


  return (
    <View className='flex-1 '>
      <View className='w-full  '>
         <Text className='text-2xl py-10 color-white bg-blue-700 text-center'>Upload your Driving License</Text>
      </View>

      <View className='w-[300px] h-[500px] mt-[100px] mx-5  items-center justify-center self-center border-2 border-dashed border-gray-900'>
       
        {
            !imageUri?(
                <>
                    <Image className='size-20' tintColor="black" source={icons.upload_icon} />
                    <TouchableOpacity onPress={pickImage}  className='items-center mt-5'>
                            <Text className='text-xl color-white bg-blue-600 p-3 rounded-md'>Upload here</Text>
                    </TouchableOpacity>


                
                
                </>

            ):(
                <>

                   <Image
                    source={{ uri: imageUri }}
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

export default Ocr */