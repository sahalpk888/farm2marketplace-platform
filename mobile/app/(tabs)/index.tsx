import { images } from "@/constants/images";
import { Link, useRouter } from "expo-router";
import { Image, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppContext } from "../context/appcontext";
import { useAuth } from "../context/authContext";




export default function Index() {

  const { enabled,setEnabled } = useAppContext()
  const router=useRouter()
  const { driver } = useAuth()

 

const handleSwitchChange = (value: boolean) => {
  setEnabled(value);

  if (value) {
    // navigate ONLY when turned ON
    router.push("/(tabs)/order");
  }
};


  return (

    <ScrollView
           contentContainerStyle={{ padding: 0 }}
      keyboardShouldPersistTaps="handled"
    >
      <SafeAreaView className="flex-1">
      <View className="flex-1  px-4  bg-slate-100">
        <View className=" mb-5 flex-row items-center  pt-5">
     
            <Image className='w-[80px] h-[80px] rounded-full border-2 '  source={images.messi} />
            <View className="ml-5">
              <Text className="text-2xl font-semibold ">Wecome Back,</Text>
              <Text className="text-2xl font-semibold "> {driver?.name ?? "Driver"}  !</Text>
            </View>

      </View>

      <View className="w-[350px] self-center rounded-3xl h-[100px] flex-row text-center items-center justify-evenly   bg-gray-500">

        <Text className="text-2xl text-center  color-amber-300 font-semibold ml-3  text-heading">
              {enabled?(
                <><Text>You are Online</Text>
                </>
              ):(
              <><Text>You are offline</Text></>
              )}
         </Text>

       
        <Switch
            value={enabled}
            onValueChange={handleSwitchChange}
            trackColor={{ false: '#d1d5db', true: '#3b82f6' }}
            thumbColor="#ffffff"
             style={{ transform: [{ scale: 2 }] }}
             className="ml-[50px]"
             
          />
         


      </View>
       {/* --------------------------------- ----  About us  -------------------------------------------------------------- */}

      <View className="w-[350px] h-[250px] relative flex   rounded-3xl  shadow-lg self-center mt-20 bg-violet-100">

     
          <View className="w-[100px] relative">
              <Image 
                className='w-[100px] h-[350px] absolute top-[-80px]' 
                source={images.truck_vertical} 
              />
            </View>
            
            <View className="flex-1 ml-[100px] ">
              <Text className=" mt-5 text-3xl font-bold">Trucklink</Text>

              <Text className="text-xl mx-auto mt-5 color-primary font-bold">A Smart web-based freight transportation platform for efficient, secure, and transaparent goods delivery.</Text>
            </View>
       



        
        
        


      </View>

      {/* ----------------------------------------------------------------------------------------------------------------------- */}

       <View className="w-[350px] h-[200px]  rounded-3xl overflow-hidden shadow-lg self-center mt-10 bg-violet-100">

        <Text className="m-5 text-xl font-semibold">Services</Text>
        <View className="flex-row flex-wrap justify-around ">
         <View className=" h-[100px] w-[100px]">

             <TouchableOpacity  className="rounded-xl shadow-lg bg-amber-50 w-[100px] h-[70px]" onPress={()=>router.push('/pages/insurance')}>
                <Image className='w-[80px] h-[70px] mx-auto ' source={images.insurance} />
                <Text className="text-black text-lg font-semibold text-center  ">Insurance</Text>     
             </TouchableOpacity>
         </View>
         <View className=" h-[100px] w-[100px]">

             <TouchableOpacity  className="rounded-xl shadow-lg bg-amber-50 w-[100px] h-[70px]"  onPress={()=>router.push('/pages/helpline')}>
                <Image className='w-[50px] h-[70px] mx-auto ' tintColor='black' source={images.helpline} />
                <Text className="text-black text-lg font-semibold text-center  ">Helpline</Text>     
             </TouchableOpacity>
         </View>
         <View className=" h-[100px] w-[100px]">

            <TouchableOpacity  className="rounded-xl shadow-lg bg-amber-50 w-[100px] h-[70px]"  onPress={()=>router.push('/pages/pdf')}>
                <Image className='w-[50px] h-[70px]   mx-auto ' tintColor='black' source={images.pdf} />
                <Text className="text-black text-lg font-semibold text-center  ">Offline View</Text>     
             </TouchableOpacity>
         </View>
          
       
          

        </View>


      </View>
 {/* ----------------------------------------------------------------------------------------------------------------------- */}
  <View className="w-[350px] h-[200px]  rounded-3xl overflow-hidden shadow-lg self-center mt-10 bg-violet-100 ">

        <Text className="m-5 text-xl font-semibold">Account Details</Text>
        <View className="flex-row flex-wrap justify-around ">
         <View className=" h-[100px] w-[100px]">

             <TouchableOpacity  className="rounded-xl shadow-lg bg-amber-50 w-[100px] h-[70px]" onPress={()=>{router.push('/pages/contact')}}>
                <Image className='w-[80px] h-[70px] mx-auto '  resizeMode="contain" source={images.contact} />
                <Text className="text-black text-lg font-semibold text-center mt-2  ">Contact us</Text>     
             </TouchableOpacity>
         </View>
         <View className=" h-[100px] w-[100px]">

             <TouchableOpacity  className="rounded-xl shadow-lg bg-amber-50 w-[100px] h-[70px]" onPress={()=>{router.push('/pages/settings')}}>
                <Image className='w-[70px] h-[70px] mx-auto '  resizeMode="contain"  source={images.settings} />
                <Text className="text-black text-lg font-semibold text-center mt-2 ">Settings</Text>     
             </TouchableOpacity>
         </View>

          
      
        </View>


      </View>






        {/* <Link href="/auth/login">click here</Link>
        <Link href="/auth/ocr" className="mt-10">OCR here</Link>
        <Link href="/auth/vehicletype" className="mt-10">vehicle here</Link> */}
      </View>


      {/* __________________________________________________________________________________________________________________________ */}

      {/* Footer Section */}
      <View className="w-full bg-gray-800 mt-10 pt-8  px-6 rounded-t-[22px] pb-[80px] ">

        {/* App Info */}
        <View className="items-center mb-6">
          <Image
            className="w-[80px] h-[80px] rounded-full mb-3"
            source={images.truck_logo}
          />
          <Text className="text-white text-2xl font-bold">Trucklink</Text>
          <Text className="text-gray-400 text-center mt-2">
            Smart freight transportation for efficient delivery
          </Text>
        </View>

        {/* Divider */}
        <View className="h-[1px] bg-gray-600 my-6" />

        {/* Stylish Paragraph */}
        <View className=" rounded-2xl p-5 mb-6 border-l-4 border-amber-400">
          <Text className="text-amber-400 text-xl font-bold mb-2 text-center">
            🚛 Driving Innovation Forward
          </Text>
          <Text
            className="text-gray-200 text-center italic"
            style={{ lineHeight: 24 }}
          >
            "Connecting drivers with opportunities, ensuring safe journeys, and
            delivering excellence on every mile. Your success is our destination."
          </Text>
        </View>

        {/* Divider */}
        <View className="h-[1px] bg-gray-600 my-6" />

        {/* Two Column Layout */}
        <View className="flex-row justify-between mb-6">

          {/* Quick Links */}
          <View className="flex-1 pr-4">
            <Text className="text-white text-lg font-semibold mb-3">
              Quick Links
            </Text>

            <View className="py-2">
              <Text className="text-gray-300">About Us</Text>
            </View>
            <View className="py-2">
              <Text className="text-gray-300">Terms & Conditions</Text>
            </View>
            <View className="py-2">
              <Text className="text-gray-300">Privacy Policy</Text>
            </View>
            <View className="py-2">
              <Text className="text-gray-300">FAQs</Text>
            </View>
          </View>

          {/* Contact Info */}
          <View className="flex-1 pl-4">
            <Text className="text-white text-lg font-semibold mb-3">
              Contact Us
            </Text>
            <Text className="text-gray-300 py-1">
              📩 support@trucklink.com
            </Text>
            <Text className="text-gray-300 py-2">
              📞 +91 180078908
            </Text>
            <Text className="text-gray-300 py-2">
              📍 Puducherry, India
            </Text>
          </View>
        </View>

        {/* Social Media */}
        <View className="items-center mb-6">
          <Text className="text-white text-lg font-semibold mb-4">
            Follow Us
          </Text>

          <View className="flex-row gap-4">
            <View className="w-12 h-12 bg-blue-600 rounded-full items-center justify-center">
              <Text className="text-white text-xl font-bold">f</Text>
            </View>
            <View className="w-12 h-12 bg-black rounded-full items-center justify-center">
              <Text className="text-white text-xl">𝕏</Text>
            </View>
            <View className="w-12 h-12 bg-blue-700 rounded-full items-center justify-center">
              <Text className="text-white text-sm font-bold">in</Text>
            </View>
            <View className="w-12 h-12 bg-blue-700  items-center justify-center">
             
               <Link href="/auth/login" className="text-white text-sm font-bold">Log in</Link>
            </View>
          
          </View>
        </View>

        {/* Divider */}
        <View className="h-[1px] bg-gray-600 my-4" />

        {/* Copyright */}
        <View className="items-center">
          <Text className="text-gray-400 text-sm">
            © 2026 Trucklink. All rights reserved.
          </Text>
          <Text className="text-gray-500 text-xs mt-2">
            Version 1.0.0
          </Text>
        </View>
</View>
    </SafeAreaView>





    </ScrollView>
    
  );
}