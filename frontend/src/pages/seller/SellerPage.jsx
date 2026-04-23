import React from 'react'
import { NavLink, Outlet } from 'react-router-dom'

const SellerPage = () => {

    
  const sahal=[
    {name:"Add product",path:"/seller"},
    {name:"Manage product",path:"/seller/track"},
    {name:"Order",path:"/seller/order"},
    {name:"History",path:"/seller/history"},

    {name:"Settings",path:"/seller/settings"},
  

  ]



  return (
    <div className='border-t-2 flex'>
       <div className='w-44 h-[750px] border-r-1 flex flex-col '>
        {
          sahal.map((pro)=>(
            <NavLink to={pro.path} end={pro.path==='/seller'} className={({isActive})=>`flex items-center py-3 px-4 gap-3 ${isActive?"border-r-4 bg-primary/10 border-primary":"hover:bg-gray-100/90 border-white"}`} >
               <p className='text-2xl ml-6 p-5'>{pro.name}</p>

            </NavLink>

          ))
        }
                    
       </div>
       <Outlet/>
    </div>
  )
}

export default SellerPage