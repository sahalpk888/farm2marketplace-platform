import { View, Text, TouchableOpacity, ScrollView, Linking } from 'react-native'
import React, { useEffect, useState } from 'react'
import * as Print from 'expo-print'
import * as Sharing from 'expo-sharing'
import { useAppContext } from '../context/appcontext'




const Offline = () => {
  const { rideData } = useAppContext()

  //const [steps, setSteps] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  /* ===============================
     FETCH DIRECTIONS (ONLY IF rideData EXISTS)
     =============================== */
 /*  useEffect(() => {
    if (!rideData) return   // ⛔ IMPORTANT: prevents crash

    const fetchDirections = async () => {
      try {
        setLoading(true)

        // ⚠️ Using pickup as destination (correct)
        // ⚠️ Origin can be current GPS later
        const originLat = 13.05
        const originLng = 80.25

        const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${originLat},${originLng}&destination=${rideData.pickupLat},${rideData.pickupLng}&mode=driving&key=${GOOGLE_API_KEY}`

        const res = await fetch(url)
        const data = await res.json()

        setSteps(
          data?.routes?.[0]?.legs?.[0]?.steps || []
        )
      } catch (err) {
        console.log('Directions error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchDirections()
  }, [rideData]) */

  const steps = rideData?.steps || [];

  /* ===============================
     ACTIONS (SAFE)
     =============================== */
  const pickupGoogleMaps = () => {
    if (!rideData) return

    const url = `https://www.google.com/maps/dir/?api=1&destination=${rideData.pickupLat},${rideData.pickupLng}&travelmode=driving`
    Linking.openURL(url)
  }
  const dropGoogleMaps = () => {
    if (!rideData) return

    const url = `https://www.google.com/maps/dir/?api=1&destination=${rideData.dropoutLat},${rideData.dropoutLng}&travelmode=driving`
    Linking.openURL(url)
  }

 

  const downloadPDF = async () => {
    if (!rideData) return

    const stepHtml = steps
      .map(
        (s: any, i: number) =>
          `<p><b>${i + 1}.</b> ${s.html_instructions.replace(
            /<[^>]+>/g,
            ''
          )} (${s.distance.text})</p>`
      )
      .join('')

    const html = `
      <html>
        <body>
          <h2>Trip Navigation</h2>
          <p><b>Order ID:</b> ${rideData.orderId}</p>
          <p><b>Pickup:</b> ${rideData.pickup}</p>
          <p><b>Drop:</b> ${rideData.dropout}</p>
          <p><b>Distance:</b> ${rideData.distanceText}</p>
          <p><b>Duration:</b> ${rideData.durationText}</p>
          <hr />
          ${stepHtml || '<p>No directions available</p>'}
        </body>
      </html>
    `

    const { uri } = await Print.printToFileAsync({ html })
    await Sharing.shareAsync(uri)
  }

  /* ===============================
     EMPTY STATE (NO RIDE)
     =============================== */
  if (!rideData) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text>No active trip found</Text>
      </View>
    )
  }

  /* ===============================
     MAIN UI
     =============================== */
  return (
    
    <ScrollView className="flex-1 bg-white p-4">

      <Text className="text-3xl font-bold mb-2 mt-10">
        Offline Navigation
      </Text>

      <Text className='text-3xl mt-10'>Pickup</Text>

      <Text className="text-xl mt-5">📍{rideData.pickup}</Text>
      {/* Google Maps */}
      <TouchableOpacity
        onPress={pickupGoogleMaps}
        className="bg-blue-600 rounded-xl p-4 mb-5 mt-5"
      >
        <Text className="text-white text-center text-lg">
          Pickup in Google Maps
        </Text>
      </TouchableOpacity>


      <Text className='text-3xl mt-10'>Dropout</Text>
      <Text className="text-xl mb-2 mt-5">📦 Drop: {rideData.dropout}</Text>

      {/* Google Maps */}
      <TouchableOpacity
        onPress={dropGoogleMaps}
        className="bg-blue-600 rounded-xl p-4 mb-5 mt-5"
      >
        <Text className="text-white text-center text-lg">
          Dropout in Google Maps
        </Text>
      </TouchableOpacity>


      <Text className="text-gray-600 mt-10">
        Distance: {rideData.distanceText}
      </Text>
      <Text className="text-gray-600 mb-4">
        Duration: {rideData.durationText}
      </Text>

      
      {/* Turn-by-turn */}
      <Text className="text-4xl font-bold mb-3 mt-10">
        Turn-by-Turn Directions
      </Text>

      {loading && (
        <Text className="text-gray-500 mb-3">
          Loading directions...
        </Text>
      )}

      {!loading && steps.length === 0 && (
        <Text className="text-gray-500 mb-3">
          Directions not available
        </Text>
      )}

      {steps.map((step, index) => (
        <View key={index} className="mb-3 mt-5">
          <Text className="text-lg">
            {index + 1}.{' '}
            {step.html_instructions.replace(/<[^>]+>/g, '')}
          </Text>
          <Text className="text-gray-500 mt-5">
            {step.distance.text}
          </Text>
        </View>
      ))}

      {/* PDF */}
      <TouchableOpacity
        onPress={downloadPDF}
        className="bg-green-600 rounded-xl p-4 mt-6 mb-10"
      >
        <Text className="text-white text-center text-lg">
          Download as PDF
        </Text>
      </TouchableOpacity>

    </ScrollView>
  )
}

export default Offline
