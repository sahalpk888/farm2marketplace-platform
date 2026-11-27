import { View, Text, TextInput, FlatList, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/appcontext';
import socket from '../services/socket.js'
import { useAuth } from '../context/authContext';

const DriverChat = () => {
  const { rideData } = useAppContext();
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
   const { driver} = useAuth()

  useEffect(() => {
    if (!rideData || !rideData.orderId) return;

    // ✅ join room
    socket.emit("joinChat", { chatId: rideData.orderId });

    // ✅ message handler
    const handleNewMessage = (msg: any) => {
      setMessages((prev) => [...prev, msg]);
    };

    socket.on("newMessage", handleNewMessage);

    // ✅ cleanup
    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [rideData?.orderId]);

  const sendMessage = () => {
    if (!text || !rideData?.orderId) return;

    socket.emit("sendMessage", {
      chatId: rideData.orderId,
      sender: "driver",
      text,
    });

    setText("");
  };

  return (
    <KeyboardAvoidingView 
      className="flex-1 bg-gray-50" 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={90}
    >
      {/* Header */}
      <View className="bg-white pt-12 pb-4 px-4 border-b border-gray-200 shadow-sm ">
        <View className="flex-row items-center">
          <View className="relative">
            <View className="w-12 h-12 rounded-full bg-gray-200 items-center justify-center">
              <Text className="text-gray-600 font-semibold text-lg">U</Text>
            </View>
        
          </View>
          <View className="ml-3">
            <Text className="text-lg font-semibold text-gray-800">User </Text>
            
          </View>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        data={messages}
        keyExtractor={(_, i) => i.toString()}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 20 }}
        renderItem={({ item }) => (
          <View className={`flex-row mb-4 items-end ${item.sender === "driver" ? "justify-end" : "justify-start"}`}>
            {item.sender !== "driver" && (
              <View className="w-8 h-8 rounded-full bg-gray-200 items-center justify-center mr-2">
                <Text className="text-gray-600 font-semibold text-sm">U</Text>
              </View>
            )}
            <View className="max-w-[75%]">
              <View className={`px-4 py-2.5 rounded-2xl shadow-sm ${
                item.sender === "driver" 
                  ? "bg-blue-600 rounded-br-sm" 
                  : "bg-white rounded-bl-sm"
              }`}>
                <Text className={`text-base leading-5 ${
                  item.sender === "driver" ? "text-white" : "text-gray-800"
                }`}>
                  {item.text}
                </Text>
                <Text className={`text-xs mt-1 ${
                  item.sender === "driver" ? "text-blue-100 text-right" : "text-gray-400"
                }`}>
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            </View>
            {item.sender === "driver" && (
              <View className="w-8 h-8 rounded-full bg-blue-600 items-center justify-center ml-2">
                <Text className="text-white font-semibold text-sm"> {driver.name?.charAt(0)?.toUpperCase() || '?'}</Text>
              </View>
            )}
          </View>
        )}
      />

      {/* Input Area */}
      <View className="bg-white px-4 py-3 border-t border-gray-200 ">
        <View className="flex-row items-end bg-gray-100 rounded-3xl px-4 py-2">
          <TextInput
            value={text}
            onChangeText={setText}
            className="flex-1 text-base text-gray-800 py-1.5 max-h-24"
            placeholder="Type a message..."
            placeholderTextColor="#999"
            multiline
            maxLength={500}
          />
          <TouchableOpacity 
            onPress={sendMessage}
            className={`w-9 h-9 rounded-full items-center justify-center ml-2 ${
              text.trim() ? "bg-blue-600" : "bg-gray-300"
            }`}
            disabled={!text.trim()}
          >
            <Text className="text-white text-lg font-bold">➤</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}

export default DriverChat