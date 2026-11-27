import { View, Text, TouchableOpacity, ScrollView, Linking } from 'react-native'
import React from 'react'

const call = (number: string) => {
  Linking.openURL(`tel:${number}`)
}

const Card = ({
  title,
  number,
  desc,
  danger,
}: {
  title: string
  number: string
  desc?: string
  danger?: boolean
}) => (
  <TouchableOpacity
    onPress={() => call(number)}
    className={`w-[48%] rounded-xl p-4 mb-4 ${
      danger ? 'bg-red-100' : 'bg-gray-100'
    }`}
    activeOpacity={0.85}
  >
    <Text className="text-lg font-bold">{title}</Text>
    <Text className="text-xl text-blue-700 mt-1">📞 {number}</Text>
    {desc && (
      <Text className="text-xs text-gray-600 mt-1">{desc}</Text>
    )}
  </TouchableOpacity>
)

const DriverHelp = () => {
  return (
    <ScrollView className="flex-1 bg-white px-4 pt-4">

      {/* 🚨 Emergency */}
      <Text className="text-2xl font-bold mb-3 text-red-600 mt-8">
        🚨 Emergency & Safety
      </Text>
      <View className="flex-row justify-between flex-wrap">
        <Card title="Ambulance" number="108" danger />
        <Card title="Fire Brigade" number="101" danger />
      </View>

      {/* 🛣️ Highway */}
      <Text className="text-2xl font-bold mb-3 mt-8">
        🛣️ Highway, Road & Traffic
      </Text>
      <View className="flex-row justify-between flex-wrap">
        <Card
          title="NH Helpline"
          number="1033"
          desc="Accidents, breakdowns"
        />
        <Card title="Traffic Police" number="1095" />
        <Card
          title="Road Accident"
          number="1073"
          desc="Highway accidents"
        />
        <Card title="Highway Patrol" number="1033" />
      </View>

      {/* 🚛 FASTag */}
      <Text className="text-2xl font-bold mb-3 mt-8">
        🚛 FASTag & Toll
      </Text>
      <View className="flex-row justify-between flex-wrap">
        <Card
          title="FASTag Helpline"
          number="1033"
          desc="Toll issues"
        />
        <Card
          title="NPCI FASTag"
          number="1800-120-1243"
        />
      </View>

      {/* ⛽ Breakdown */}
      <Text className="text-2xl font-bold mb-3 mt-8">
        ⛽ Fuel & Breakdown
      </Text>
      <View className="flex-row justify-between flex-wrap">
        <Card title="IOCL / HPCL" number="1906" />
        <Card title="BPCL" number="1800-22-4344" />
        <Card
          title="Roadside Assist"
          number="1800-209-5858"
        />
      </View>

      {/* 🩺 Health */}
      <Text className="text-2xl font-bold mb-3 mt-8">
        🩺 Health & Fatigue
      </Text>
      <View className="flex-row justify-between flex-wrap">
        <Card title="Medical Emergency" number="108" />
        <Card
          title="Mental Health"
          number="14416"
        />
      </View>

      {/* 🧾 Insurance */}
      <Text className="text-2xl font-bold mb-3 mt-8">
        🧾 Insurance & Legal
      </Text>
      <View className="flex-row justify-between flex-wrap mb-10">
        <Card title="IRDAI" number="155255" />
        <Card title="Legal Aid" number="1516" />
      </View>

    </ScrollView>
  )
}

export default DriverHelp
