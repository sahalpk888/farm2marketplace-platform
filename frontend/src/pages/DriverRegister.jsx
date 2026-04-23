import React from 'react'
import { assets } from '../assets/assets'

const DriverRegister = () => {
  return (
    <div className='flex flex-col items-center min-h-screen  justify-center pb-20 '>
        <div className=''>
            <img src={assets.truck} className='w-200 h-100'  />
        </div>
        <div className='items-center flex flex-col'>
            <h1 className='text-3xl font-semibold text-primary '>Register Now!</h1>
            <div  className='flex flex-col mt-10  w-70 '>
                <label className='px-1 text-primary-dull'>
                    Email
                </label>
                <input placeholder='Enter Your Email' className='border border-gray-300 text-gray-900 rounded-md px-3 pt-2 pb-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'></input>
                <label className='mt-3 text-primary-dull px-1'>
                    Password
                </label>
                <input placeholder='Enter Your Password' className='border border-gray-300 text-gray-900 rounded-md px-3 pt-2 pb-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'></input>

                <button className='w-full h-[34px] text-white bg-primary rounded-[10px] mt-5'>Next</button>
            </div>
        </div>
    </div>
  )
}

export default DriverRegister