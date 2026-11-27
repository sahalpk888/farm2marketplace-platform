import { View, Text, TouchableOpacity, Image, Linking } from 'react-native'
import React from 'react'

type Props = {
  name: string
  image: any
  link: string
}

const InsuranceCard = ({ name, image, link }: Props) => {
  const openLink = async () => {
    await Linking.openURL(link)
  }

  return (
    <TouchableOpacity
      onPress={openLink}
      className="w-[30%] mb-4 bg-amber-50 rounded-xl shadow-md p-2 items-center mt-[50px]"
      activeOpacity={0.8}
    >
      <Image
        source={image}
        resizeMode="contain"
        className="w-[70px] h-[50px]"
      />

      <Text
        className="text-center text-sm font-semibold mt-2"
        numberOfLines={2}
      >
        {name}
      </Text>
    </TouchableOpacity>
  )
}

export default InsuranceCard
