import React from 'react'
import { NavLink } from 'react-router-dom'
import { assets } from '../assets/assets'

const Register = () => {
  return (
    <div>
        
        <div className='flex flex-col h-screen items-center place-content-center justify-center'>
            <h1 className='text-6xl font-bold text-third'>I am going to be ?</h1>
            <div className='flex w-full  gap-50  items-center place-content-center justify-center mt-20'>
                <NavLink className='flex flex-col items-center' to='/registerdriver'>
                    <img className='w-80 h-80 rounded-full outline-1' src={assets.driver} />
                    <p className='text-3xl font-bold mt-10 text-primary-dull'>A Driver</p>
                </NavLink>
                <NavLink className='flex flex-col items-center'>
                    <img className='w-80 h-80 rounded-full outline-1' src={assets.shipper} />
                    <p className='text-3xl font-bold mt-10 text-primary-dull'>A Shipper</p>
                </NavLink>
            </div>
        </div>
    </div>
  )
}

export default Register