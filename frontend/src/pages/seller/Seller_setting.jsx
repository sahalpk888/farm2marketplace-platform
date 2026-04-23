import React from 'react'
import { assets } from '../../assets/assets'
import { useAppContext } from '../../context/AppContext'
import { useState } from 'react'
import { useEffect } from 'react'

const Seller_setting = () => {

  const{sellerDetails,setSellerdetails}=useAppContext()

  
     const [formData, setFormData] = useState({
        email: '',
        name: '',
        phone: '',
        username:'',
        location:''

    })


    useEffect(() => {

      if(sellerDetails){
          setFormData({
            email:sellerDetails.email ,
            name:sellerDetails.name ,
            phone:sellerDetails.phone ,
            username:sellerDetails.username ,
            location:sellerDetails.location.address ,
           
          })
      }
        
        
    }, [sellerDetails])  

     
   

  
  

   


  return (
    <div className='m-10 relative '>
        <div className='flex items-center  gap-6'>
            <img 
                src={assets.logo}
                alt="Profile"
                className="w-44 h-44 rounded-full object-cover border-2 border-gray-300"
            />
            <h1 className='text-4xl'>  { `Welcome ${formData.name} !` }</h1>
        </div>
        <div className='grid grid-cols-2'> 
            <div className='flex gap-5 mt-10'>
                <h1 className='text-2xl'>Username : </h1>
                <input className='text-xl border-1 w-30 pl-2' value={formData.username}  disabled/>
            </div>
            <div className='flex gap-5 mt-10'>
                <h1 className='text-2xl'>Email : </h1>
                <input className='text-xl border-1 w-70 pl-2' value={formData.email}  />
                
            </div>
            <div className='flex gap-5 mt-10'>
                <h1 className='text-2xl'>Password : </h1>
                <input className='text-xl border-1 w-30 pl-2' value="******" />
     
            </div>
            <div className='flex gap-5 mt-10'>
                <h1 className='text-2xl'>Phone no : </h1>
                <input className='text-xl border-1 w-30 pl-2' value={formData.phone} />
            
            </div>
            <div className='flex gap-5 mt-10'>
                <h1 className='text-2xl'>Name : </h1>
                <input className='text-xl border-1 w-30 pl-2' value={formData.name} />
          
            </div>
            <div className='flex gap-5 mt-10'>
                <h1 className='text-2xl'>Location : </h1>
                <input className='text-xl border-1 w-fit pl-2' value={formData.location} />
              
                
            </div>
        </div>
        <div className='absolute bottom-30'>
            <button className='p-2 w-30 bg-green-500 text-white rounded'>Save</button>
            
        </div>
    </div>
  )
}

export default Seller_setting