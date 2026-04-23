import React from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom';

const Dashboard = () => {

    const ok=[
        {name:"Home",path:"/admin"},
        {name:"Orders",path:"/admin/orders"},
        {name:"Payment",path:"/admin/payment"},
        {name:"Customer Service",path:"/admin/customersupport"}

        
    ]
  return (
    <div className='border-t-1 flex'>
        <div className='flex flex-col w-44 h-[750px] border-r pt-4'>

            {ok.map((pro)=>(

                <NavLink to={pro.path} end={pro.path==='/admin'} className={({isActive})=>`flex items-center py-3 px-4 gap-3 ${isActive?"border-r-4 bg-primary/10 border-primary":"hover:bg-gray-100/90 border-white"}`}>
                    <p className='text-2xl ml-6 p-5'>{pro.name}</p>
                </NavLink>


            ))}
        
        </div>
        <Outlet/>
        
    </div>
  )
}

export default Dashboard