import React from 'react'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'

const MainBanner = () => {

  const{navigate}=useAppContext();

  return (
    <div className='w-full flex'>
       <div className='w-1/2  flex justify-center flex-col pl-25'>
            <p className='text-6xl font-bold'>Connect Directly <br/>with Drivers & <br/>Companies</p>
            <p className='max-w-100 py-3 text-third'>Skip the middleman. Save on commissions. 
                Power your logistics with AI-driven smart matching, OCR document processing, 
                and real-time tracking.
            </p>
            <button className='bg-primary text-white w-40 h-10 rounded-sm cursor-pointer' onClick={()=>navigate('/register')}>
              Register Now!
            </button>
       </div>
       <div className='w-1/2 flex items-center justify-center'> 
         <img src={assets.banner} />

       </div>
    </div>
  )
}

export default MainBanner