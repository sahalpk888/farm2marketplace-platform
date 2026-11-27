import React from 'react'
import { ScrollView, Text, View, Image, TouchableOpacity } from 'react-native'
import { useAuth } from '../context/authContext'
import { User, Mail, CreditCard, Calendar, Droplet, MapPin, Truck, Package, Hash, LogOut, ChevronRight } from 'lucide-react-native'

const ProfileHeader = ({ driver }: any) => (
  <View className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-6 mb-6 shadow-lg">
    <View className="flex-row items-center mb-4">
      <View className="w-20 h-20 bg-white rounded-full items-center justify-center mr-4 shadow">
        <Text className="text-3xl font-bold text-blue-600">
          {driver.name?.charAt(0)?.toUpperCase() || '?'}
        </Text>
      </View>
      <View className="flex-1">
        <Text className="text-2xl font-bold  mb-1">{driver.name}</Text>
        <Text className=" text-sm">{driver.email}</Text>
      </View>
    </View>
    
    {/* Quick Stats */}
    <View className="flex-row justify-between mt-4 pt-4 border-t border-blue-500">
      <View className="items-center flex-1">
        <Text className=" text-xs mb-1">License Type</Text>
        <Text className=" font-bold text-lg">
          {driver.license?.licenseType || '-'}
        </Text>
      </View>
      <View className="items-center flex-1 border-l border-r border-blue-500">
        <Text className=" text-xs mb-1">Vehicle</Text>
        <Text className=" font-bold text-lg">
          {driver.vehicle?.category || '-'}
        </Text>
      </View>
      <View className="items-center flex-1">
        <Text className=" text-xs mb-1">Capacity</Text>
        <Text className=" font-bold text-lg">
          {driver.vehicle?.capacityTon ? `${driver.vehicle.capacityTon}T` : '-'}
        </Text>
      </View>
    </View>
  </View>
)

const InfoCard = ({ icon: Icon, label, value }: any) => (
  <View className="flex-row items-center bg-white rounded-2xl p-4 mb-3 shadow-sm">
    <View className="w-10 h-10 bg-blue-50 rounded-full items-center justify-center mr-3">
      <Icon size={20} color="#3b82f6" />
    </View>
    <View className="flex-1">
      <Text className="text-gray-500 text-xs mb-1">{label}</Text>
      <Text className="text-gray-900 font-semibold text-base">{value || '-'}</Text>
    </View>
    <ChevronRight size={20} color="#d1d5db" />
  </View>
)

const ImageCard = ({ title, imageUrl }: any) => (
  <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm mt-5">
    <Text className="text-gray-700 font-semibold mb-3 text-lg">{title}</Text>
    {imageUrl ? (
      <View className="relative">
        <Image
          source={{ uri: imageUrl }}
          className="w-full h-48 rounded-xl"
          resizeMode="cover"
        />
        <View className="absolute top-2 right-2 bg-green-500 rounded-full px-3 py-1">
          <Text className="text-white text-xs font-semibold">✓ Verified</Text>
        </View>
      </View>
    ) : (
      <View className="w-full h-48 bg-gray-100 rounded-xl items-center justify-center">
        <Text className="text-gray-400">No image uploaded</Text>
      </View>
    )}
  </View>
)

const SectionTitle = ({ title, subtitle }: any) => (
  <View className="mb-4 mt-5">
    <Text className="text-xl font-bold text-gray-900">{title}</Text>
    
  </View>
)

const Settings = () => {
  const { driver, logout } = useAuth()

  if (!driver) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <View className="w-20 h-20 bg-gray-200 rounded-full items-center justify-center mb-4">
          <User size={40} color="#9ca3af" />
        </View>
        <Text className="text-gray-500 text-lg">Not logged in</Text>
      </View>
    )
  }

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header with gradient background */}
      <View className="bg-gray-800 pt-12 pb-8 px-4 mb-2">
        <Text className="text-white text-3xl font-bold">Profile</Text>
        <Text className="text-blue-100 mt-1">Manage your account details</Text>
      </View>

      <View className="px-4 -mt-4">
        {/* Profile Header */}
        <ProfileHeader driver={driver} />

        {/* License Information */}
        <SectionTitle 
          title="License Information" 
          subtitle="Your driving credentials"
        />
        <InfoCard 
          icon={CreditCard} 
          label="License Number" 
          value={driver.license?.number} 
        />
        <InfoCard 
          icon={Calendar} 
          label="Date of Birth" 
          value={driver.license?.dob} 
        />
        <InfoCard 
          icon={Droplet} 
          label="Blood Group" 
          value={driver.license?.bloodGroup} 
        />
        <InfoCard 
          icon={MapPin} 
          label="Address" 
          value={driver.license?.address} 
        />

        {driver.license?.photoUrl && (
          <ImageCard 
            title="License Photo" 
            imageUrl={driver.license.photoUrl} 
          />
        )}

        {/* Vehicle Information */}
        <SectionTitle 
          title="Vehicle Details" 
          subtitle="Your registered vehicle"
        />
        <InfoCard 
          icon={Truck} 
          label="Vehicle Category" 
          value={driver.vehicle?.category} 
        />
        <InfoCard 
          icon={Package} 
          label="Load Capacity" 
          value={driver.vehicle?.capacityTon ? `${driver.vehicle.capacityTon} Tons` : '-'} 
        />
        <InfoCard 
          icon={Hash} 
          label="Number Plate" 
          value={driver.vehicle?.numberplate} 
        />

        {driver.vehicle?.numberPlatePhotoUrl && (
          <ImageCard 
            title="Vehicle Number Plate" 
            imageUrl={driver.vehicle.numberPlatePhotoUrl} 
          />
        )}

        {/* Logout Button */}
        <TouchableOpacity
          onPress={logout}
          className="bg-red-500 rounded-2xl p-5 mb-8 shadow-lg active:bg-red-600"
          activeOpacity={0.8}
        >
          <View className="flex-row items-center justify-center">
            <LogOut size={24} color="white" />
            <Text className="text-white text-lg font-bold ml-2">Sign Out</Text>
          </View>
        </TouchableOpacity>

        {/* Footer */}
        <View className="items-center pb-8">
          <Text className="text-gray-400 text-xs">Version 1.0.0</Text>
        </View>
      </View>
    </ScrollView>
  )
}

export default Settings