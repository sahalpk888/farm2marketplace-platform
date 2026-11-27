import { icons } from '@/constants/icons'
import { images } from '@/constants/images'
import { Tabs } from 'expo-router'
import React from 'react'
import { Image, ImageBackground, Text, View } from 'react-native'


const Sahal=({focused,icon,title}:any)=>{
     if(focused){
        return(
            <>
                    <ImageBackground source={images.highlight} className=' flex flex-row flex-1 w-full min-w-[114px] mt-4 min-h-16 justify-center items-center rounded-full overflow-hidden'>
                        <Image className='size-5' tintColor="black" source={icon} />
                            <Text className='ml-2 '>{title}</Text>
                    </ImageBackground>
                    
            
            
            
            </>
        )
     }

     return(
        <View className='size-full justify-center items-center mt-4 rounded-full'>
            <Image source={icon} tintColor="blue" className='size-5' />
        </View>
     )
}

const _layout = () => {
  return (
    <Tabs screenOptions={{tabBarShowLabel:false,
                          tabBarItemStyle:{
                            width:'100%',
                            height:'100%',
                            justifyContent:'center',
                            alignItems:'center',
                    
                          },
                          tabBarStyle:{
                            backgroundColor:'#0f0D23',
                            borderRadius:50,
                            marginHorizontal:20,
                            marginBottom:36,
                            position:'absolute',
                            overflow:'hidden',
                            height:52,
                            borderWidth:1,
                         
                               
                          }
    }}>

        <Tabs.Screen  name="index" options={{title:"Home",headerShown:false, tabBarIcon:({focused})=>(
            <Sahal
                focused={focused}
                icon={icons.home}
                title="Home"
            
            />
            
            )}} />
        <Tabs.Screen  name="order" options={{title:"Order",headerShown:false,tabBarIcon:({focused})=>(
            <Sahal
                focused={focused}
                icon={icons.order}
                title="Order"
            
            />)}} />
        <Tabs.Screen  name="history" options={{title:"History",headerShown:false,tabBarIcon:({focused})=>(
            <Sahal
                focused={focused}
                icon={icons.history}
                title="History"
            
            />)}} />
        <Tabs.Screen  name="chat" options={{title:"Chat",headerShown:false, tabBarStyle: { display: 'none' },tabBarIcon:({focused},)=>(
            <Sahal
                focused={focused}
                icon={icons.chat}
                title="Chat"
            
            />)}} />


    </Tabs>
  )
}

export default _layout