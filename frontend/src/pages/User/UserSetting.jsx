import React from 'react'
import { assets } from '../../assets/assets'
import { useAppContext } from '../../context/AppContext'
import { useEffect } from 'react'
import { useState } from 'react'
import axios from 'axios'

const UserSetting = () => {


    const {orderdetails,userlogin,setuserlogin, navigate,logout,userDetails,setUserdetails } = useAppContext()
    const [loading, setLoading] = useState(true)
     const [formData, setFormData] = useState({
        email: '',
        password: '',
        phone: ''
    })


    useEffect(() => {
        console.log('🔍 UserSettings useEffect running')  // ADD THIS
       
        
        const fetch = async() => {
            // If user exists, just use it
            if(userDetails){
                 console.log('✅ User exists in context, using it') 
                  console.log('👤 userlogin from context:', userDetails)  // ADD THIS
                setFormData({
                    email: userDetails.email || '',
                    phone: userDetails.phone || '',
                    password: '',
                
                })
                setLoading(false)
                return  // ← Add this return
            }
             console.log('📡 No user in context, fetching...')  // ADD THIS

            // Only fetch if no user
            setLoading(true)
            try{
                const res = await axios.get(
                    `${import.meta.env.VITE_API_URL}/api/user/userauth`,
                    { withCredentials: true }
                )
                 console.log('📦 Fetch response:', res.data)  // ADD THIS
                 console.log('📦 Full response:', res.data)  // ADD THIS
                console.log('👤 User object:', res.data.user)  // ADD THIS
                 if (!res.data.user) {  // ADD THIS CHECK
                    console.log('❌ User is null/undefined!')
                    return
                }
                
                console.log('✅ User data exists:', res.data.user)  // ADD THIS
                
               


                if(res.data.success){
                    setUserdetails(res.data.user)
                    setFormData({
                        email: res.data.user.email,
                        phone: res.data.user.phone,
                        password: ''
                    })
                }
            } catch(err) {
                console.error('Failed to fetch user data:', err)
            } finally {
                setLoading(false)
            }
        }
        fetch()
    }, [])  // ← Keep empty array

     // Loading state
    if (loading) {
        return (
            <div className='m-10 flex justify-center items-center h-screen'>
                <div className='text-2xl'>Loading user data...</div>
            </div>
        )
    }

    // Not authenticated
    if (!userDetails) {
        return (
            <div className='m-10 flex justify-center items-center h-screen'>
                <div className='text-2xl'>Redirecting to login...</div>
            </div>
        )
    }

   


  return (
    <div className='m-10 relative '>
        <div className='flex items-center  gap-6'>
           <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 text-lg font-semibold">
              {userDetails?.name.charAt(0)}
        </div>
            <h1 className='text-4xl'>  {userDetails ? `Welcome ${userDetails.name} !` : "Welcome User"}</h1>
        </div>
        <div className='flex flex-col'> 
            <div className='flex gap-5 mt-10'>
                <h1 className='text-2xl'>Username : </h1>
                <input className='text-xl border-1 w-30 pl-2' value={userDetails.username || 'N/A'}  disabled/>
            </div>
            <div className='flex gap-5 mt-10'>
                <h1 className='text-2xl'>Email : </h1>
                <input className='text-xl border-1 w-70 pl-2' value={formData.email}  />
               
            </div>
            <div className='flex gap-5 mt-10'>
                <h1 className='text-2xl'>Location : </h1>
                <input className='text-xl border-1 w-75 pl-2' value={userDetails.location.address}  />
        
            </div>
            <div className='flex gap-5 mt-10'>
                <h1 className='text-2xl'>Password : </h1>
                <input className='text-xl border-1 w-30 pl-2' value="******" />
              
            </div>
            <div className='flex gap-5 mt-10'>
                <h1 className='text-2xl'>Phone no : </h1>
                <input className='text-xl border-1 w-30 pl-2' value={formData.phone} />
    
            </div>
        </div>
        <div className='absolute bottom-30'>
            <button className='p-2 w-30 bg-green-500 text-white rounded'>Save</button>
            <button onClick={logout} className='p-2 w-30 bg-red-500 text-white rounded'>logout</button>
        </div>
    </div>
  )
}

export default UserSetting