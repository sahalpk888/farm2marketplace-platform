import React, { useState } from 'react'
import { 
  ScrollView, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Linking
} from 'react-native'
import { Mail, Phone, MapPin, MessageSquare, User, Send } from 'lucide-react-native'
import { useAuth } from '../context/authContext'

const ContactCard = ({ icon: Icon, title, subtitle, onPress }: any) => (
  <TouchableOpacity
    onPress={onPress}
    className="bg-white rounded-2xl p-5 mb-4 shadow-sm active:bg-gray-50"
    activeOpacity={0.7}
  >
    <View className="flex-row items-center">
      <View className="w-12 h-12 bg-blue-50 rounded-full items-center justify-center mr-4">
        <Icon size={24} color="#3b82f6" />
      </View>
      <View className="flex-1">
        <Text className="text-gray-900 font-semibold text-base mb-1">{title}</Text>
        <Text className="text-gray-500 text-sm">{subtitle}</Text>
      </View>
    </View>
  </TouchableOpacity>
)

const ContactUs = () => {
  const { driver } = useAuth()
  const [name, setName] = useState(driver?.name || '')
  const [email, setEmail] = useState(driver?.email || '')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

 
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-gray-50"
    >
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-gray-800 pt-12 pb-8 px-4 mb-2">
          <Text className="text-white text-3xl font-bold">Contact Us</Text>
          <Text className="text-blue-100 mt-1">We're here to help you</Text>
        </View>

        <View className="px-4 -mt-4">
          {/* Quick Contact Cards */}
          <View className="bg-white rounded-3xl p-4 mb-6 shadow-lg">
            <Text className="text-lg font-bold text-gray-900 mb-4">Get in Touch</Text>
            
            <ContactCard
              icon={Mail}
              title="Email Us"
              subtitle="support@trucklink.com"
              
            />
            
            <ContactCard
              icon={Phone}
              title="Call Us"
              subtitle="+91 987654321"
              
            />
            
            <ContactCard
              icon={MapPin}
              title="Visit Us"
              subtitle="Puducherry, India"
              
            />
          </View>

          {/* Contact Form */}
          <View className="bg-white rounded-3xl p-6 shadow-lg mb-6">
            <Text className="text-lg font-bold text-gray-900 mb-4">Send us a Message</Text>

        

            {/* Subject Input */}
            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2">Subject</Text>
              <View className="flex-row items-center bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
                <MessageSquare size={20} color="#9ca3af" />
                <TextInput
                  value={subject}
                  onChangeText={setSubject}
                  placeholder="What is this about?"
                  className="flex-1 ml-3 text-base text-gray-900"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>

            {/* Message Input */}
            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2">Message</Text>
              <View className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
                <TextInput
                  value={message}
                  onChangeText={setMessage}
                  placeholder="Tell us more about your inquiry..."
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                  className="text-base text-gray-900 min-h-[120px]"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
             
              disabled={isSubmitting}
              className={`rounded-2xl p-5 shadow-lg ${
                isSubmitting ? 'bg-gray-400' : 'bg-blue-600 active:bg-blue-700'
              }`}
              activeOpacity={0.8}
            >
              {isSubmitting ? (
                <View className="flex-row items-center justify-center">
                  <ActivityIndicator color="white" />
                  <Text className="text-white text-lg font-bold ml-2">Sending...</Text>
                </View>
              ) : (
                <View className="flex-row items-center justify-center">
                  <Send size={24} color="white" />
                  <Text className="text-white text-lg font-bold ml-2">Send Message</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

         
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export default ContactUs