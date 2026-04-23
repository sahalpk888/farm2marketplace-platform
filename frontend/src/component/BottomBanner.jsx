import React from 'react'

const BottomBanner = () => {

    const items=[
        {per: '0%',val:'Commission on First 100 Bookings'},
        {per: '95%',val:'OCR accuracy Rate'},
        {per: '24/7',val:'AI-Powered Support'},
        {per: '30%',val:'Faster Driver Onboarding'}
    ]
  return (
    <div className='w-full h-25 mt-5 py-8 bg-primary flex items-center justify-around'>
        {
            items.map((item)=>(
                <div className='flex flex-col items-center '>
                    <p className='text-white font-bold text-2xl'>{item.per}</p>
                    <p className='text-white'>{item.val}</p>

                </div>

            ))
        }
        
    </div>
  )
}

export default BottomBanner