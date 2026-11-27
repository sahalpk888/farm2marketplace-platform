import { View, Text, TouchableOpacity, Image, FlatList } from 'react-native'
import React from 'react'
import { images } from '@/constants/images'
import InsuranceCard from '../component/insurancePage'

const Insurance = () => {

    const items=[
        {name:"Reliance Insurance",image:images.reliance,  link:'https://www.reliancegeneral.co.in/motor-insurance/commercial-vehicle-insurance/truck-insurance'},
        {name:"HDFC Insurance",image:images.hdfc,  link:'https://www.hdfcergo.com/commercial-vehicle-insurance'},
        {name:"Zuno Insurance",image:images.zuno,  link:'https://www.hizuno.com/car-insurance/commercial-vehicle-insurance'},
        {name:"Digit Insurance",image:images.digit,  link:'https://www.godigit.com/motor-insurance/commercial-vehicle-insurance/truck-insurance'},
        {name:"Shriram Insurance",image:images.shriram,  link:'https://www.shriramgi.com/goods-carrying-vehicle-insurance'},
        {name:"New india Insurance",image:images.newindia,  link:'https://www.newindia.co.in/motor-insurance/commercial-vehicle-insurance'},
        {name:"Bajaj Insurance",image:images.bajaj,  link:'https://www.bajajgeneralinsurance.com/motor-insurance/commercial-vehicle-insurance.html'},
        {name:"SBI Insurance",image:images.sbi,  link:'https://www.sbigeneral.in/motor-insurance/commercial-motor-insurance'},
        {name:"United Insurance",image:images.united,  link:'https://www.policybazaar.com/insurance-companies/united-india-commercial-vehicle-insurance/'},
      
    ]


  return (
    <View className="flex-1 px-4 mt-5">
      <Text className="text-4xl text-center my-5 font-bold ">
        Insurance Providers
      </Text>

      <FlatList
        data={items}
        keyExtractor={(item) => item.name}
        numColumns={3}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        renderItem={({ item }) => (
          <InsuranceCard
            name={item.name}
            image={item.image}
            link={item.link}
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  )
}

export default Insurance