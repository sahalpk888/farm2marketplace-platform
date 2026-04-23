import React from 'react'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'

const Productcard = ({name,sahal}) => {

  const{navigate}=useAppContext()
  return (
    <button className='w-50 h-60  rounded-sm ' onClick={()=>{
                                                   const formatted = sahal.toLowerCase().replace(/\s+/g, ""); //remove uppercase to lowercase and if any space make to '' between eg:=> mobiel phone ==> mobilephone
                                                   navigate(`/product/${formatted}`)}}>

        <div className='w-full flex justify-center pt-5'>
            <img src={assets[name.toLowerCase().replace(/\s+/g, "")]} className='w-40 h-40 object-contain border-2 rounded-xl' />
        </div>

        <div className='w-full flex justify-center flex-col items-center'>
            <h1 className='text-2xl font-bold mt-2'>{name}</h1>
           
        </div>


       
    </button>
  )
}

export default Productcard