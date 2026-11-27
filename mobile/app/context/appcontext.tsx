import React, { createContext, ReactNode, useContext, useState, useMemo } from 'react'

interface AppContextType {
  imageUri: string | null
  setImageUri: (uri: string | null) => void
  extractedData: any
  setExtractedData: (data: any) => void
  plateuri: string | null
  setPlateuri: (uri: string | null) => void
  platedata: any
  setPlatedata: (data: any) => void
  enabled: boolean
  setEnabled: (value: boolean) => void
  ocrdata: any
  setOcrdata: (data: any) => void
  rideData: any
  setRidedata: (data: any) => void
  orderID: any
  setOrderID: (data: any) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [imageUri, setImageUri] = useState<string | null>(null)
  const [extractedData, setExtractedData] = useState<any>(null)
  const [plateuri, setPlateuri] = useState<string | null>(null)
  const [platedata, setPlatedata] = useState<any>(null)
  const [enabled, setEnabled] = useState(false)
  const [ocrdata, setOcrdata] = useState<any>(null)
  const [rideData, setRidedata] = useState<any>(null)
  const [orderID, setOrderID] = useState<any>(null)

  // ✅ FIX: useMemo prevents value object from being recreated on every render
  const value = useMemo(
    () => ({
      imageUri,
      setImageUri,
      extractedData,
      setExtractedData,
      plateuri,
      setPlateuri,
      platedata,
      setPlatedata,
      enabled,
      setEnabled,
      ocrdata,
      setOcrdata,
      rideData,
      setRidedata,
      orderID,
      setOrderID
    }),
    [imageUri, extractedData, plateuri, platedata, enabled, ocrdata, rideData,orderID]
  )

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export const useAppContext = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider')
  }
  return context
}