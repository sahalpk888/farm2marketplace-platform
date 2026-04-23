import React from 'react'
import { useAppContext } from '../context/AppContext'
import { useEffect,useState } from 'react'

const OcrPage = () => {

  const { ocrData,navigate } = useAppContext()

  console.log("OcrPage - ocrData:", ocrData)

  // Redirect if no OCR data (user opened page manually)
  useEffect(() => {
    if (!ocrData) navigate("/ocr")
  }, [ocrData, navigate])

  const [fullName, setFullName] = useState("")
  const [pincode, setPincode] = useState("")
  const [address, setAddress] = useState("")
  const [licenseNumber, setLicenseNumber] = useState("")
  const [doi, setDoi] = useState("")
  const [validTill, setValidTill] = useState("")
  const [licenseType, setLicenseType] = useState("")
  const [age, setAge] = useState("")

 

  useEffect(() => {
      if (ocrData) {
          setFullName(ocrData.name || "")
          setAddress(ocrData.address || "")
          setLicenseNumber(ocrData.licenseNumber || "")
          setDoi(ocrData.issueDate || "") // Changed from dob
          setValidTill(ocrData.validTill || "") // Add this
          
          // Calculate age from DOB if available
          if (ocrData.dob) {
              const dobParts = ocrData.dob.split(/[\/\-]/);
              if (dobParts.length === 3) {
                  const birthYear = parseInt(dobParts[2]);
                  const currentYear = new Date().getFullYear();
                  setAge(String(currentYear - birthYear));
              }
          }
      }
  }, [ocrData])

  // ✅ Don't render form until ocrData is available
  if (!ocrData) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>
  }

  return (
    <div>
      <h1 className='flex justify-center text-4xl font-bold mt-10'>Your Details</h1>

      <div className='flex gap-20 justify-center items-center mt-10'>
        
        <div className='flex flex-col gap-4'>
          <div>
            <h4>Full Name</h4>
            <input className='bg-gray-100 w-110 p-3' value={fullName} onChange={e => setFullName(e.target.value)} />
          </div>

          <div className='flex gap-10'>
            <div>
              <h4>Pincode</h4>
              <input className='bg-gray-100 w-50 p-3' value={pincode} onChange={e => setPincode(e.target.value)} />
            </div>
          </div>

          <div>
            <h4>Address</h4>
            <input className='bg-gray-100 w-110 p-3' value={address} onChange={e => setAddress(e.target.value)} />
          </div>
        </div>

        <div className='flex flex-col gap-4'>
          <div>
            <h4>License Number</h4>
            <input className='bg-gray-100 w-110 p-3' value={licenseNumber} onChange={e => setLicenseNumber(e.target.value)} />
          </div>

          <div className='flex gap-10'>
            <div>
              <h4>DOI</h4>
              <input className='bg-gray-100 w-50 p-3' value={doi} onChange={e => setDoi(e.target.value)} />
            </div>
          </div>

          <div className='flex gap-10'>
            <div>
              <h4>License Type</h4>
              <input className='bg-gray-100 w-50 p-3' value={licenseType} onChange={e => setLicenseType(e.target.value)} />
            </div>
            <div>
              <h4>Age</h4>
              <input className='bg-gray-100 w-50 p-3' value={age} onChange={e => setAge(e.target.value)} />
            </div>
          </div>
        </div>

      </div>

      {/* Show the preview */}
      {ocrData?.imagePreview && (
        <div className='flex justify-center mt-6'>
          <img src={ocrData.imagePreview} alt="Preview" className="max-w-xs" />
        </div>
      )}

    </div>
  )
}


  
  /* return (
    <div>
      <h1 className='items-center flex flex-col text-4xl font-bold mt-10'>
        Your details
      </h1>

      <div className='flex gap-20 justify-center items-center m-auto  mt-10' >
          <div className='flex flex-col gap-4'>
            <div>
              <h4>Full Name</h4>
              <input type="text" className=' bg-gray-100 w-110 p-3'/>
            </div>
            <div className='flex gap-10'>
                   <div>
                     <h4 className=''>Gender</h4>
                      <input type="text" className=' bg-gray-100 w-50 p-3'/>
                   </div>
                    <div>
                      <h4 className=''>Pincode</h4>
                      <input type="text" className=' bg-gray-100 w-50 p-3'/>
                    </div>
            </div>
            <div>
               <h4 className=''>Address</h4>
               <input type="text" className=' bg-gray-100 w-110 p-3'/>
              
            </div>
            
          </div>
          <div className='flex flex-col gap-4'>
             <div>
                <h4 className=''>License Number</h4>
                <input type="text" className=' bg-gray-100 w-110 p-3'/>
             </div>
             
             <div className='flex  gap-10'>
                <div>
                  <h4 className=''>DOI</h4>
                  <input type="text" className=' bg-gray-100 w-50 p-3'/>
                </div>
                <div>
                  <h4 className=''>Valid till</h4>
                  <input type="text" className=' bg-gray-100 w-50 p-3'/>
                </div>
             </div>
             <div className='flex  gap-10'>
                <div>
                  <h4 className=''>License Type</h4>
                  <input type="text" className=' bg-gray-100 w-50 p-3'/>
                </div>
                <div>
                  <h4 className=''>Age</h4>
                  <input type="text" className=' bg-gray-100 w-50 p-3'/>
                </div>
             </div>
             

          </div>
      </div>

    </div>
  ) */


export default OcrPage