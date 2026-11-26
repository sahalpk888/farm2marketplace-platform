import React, { useEffect } from 'react'
import { NavLink, Outlet } from 'react-router-dom'


const UserPage = () => {

  


  const sahal=[
    {name:"Browse",path:"/user/browse"},
    {name:"Home",path:"/user"},
    {name:"Notify",path:"/user/notify"},
    {name:"Track Order",path:"/user/order"},
    {name:"History",path:"/user/history"},
    {name:"AI Order",path:"/user/ai"},
    {name:"Chat",path:"/user/userchat"},
    {name:"Settings",path:"/user/settings"},
  

  ]

  


  return (
    <div className='border-t-2 flex'>
       <div className='w-44 h-[750px] border-r-1 flex flex-col '>
        {
          sahal.map((pro)=>(
            <NavLink to={pro.path} end={pro.path==='/user'} className={({isActive})=>`flex items-center py-3 px-4 gap-3 ${isActive?"border-r-4 bg-primary/10 border-primary":"hover:bg-gray-100/90 border-white"}`} >
               <p className='text-2xl ml-6 p-5'>{pro.name}</p>

            </NavLink>

          ))
        }
                    
       </div>
       <Outlet/>
    </div>
  )
}

export default UserPage