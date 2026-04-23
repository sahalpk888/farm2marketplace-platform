import React from 'react'
import { assets } from '../assets/assets';
import { NavLink } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const Nav = () => {

    const { userDetails, logout } = useAppContext();



  return (
    <div className='flex justify-between items-center p-5'>
        <div className='px-7'>
            <NavLink to='/'>
                <img className='w-50 h-20  object-cover' src={assets.logo} />
            </NavLink>
            
        </div>
        <div className=''>
            <NavLink to={"/"} className={'px-5 text-third'}>Service</NavLink>
            <NavLink to={"/"} className={'px-5 text-third'}>About us</NavLink>
            <NavLink to={"/"} className={'px-5 text-third'}>Feature</NavLink>
            <NavLink to={"/"} className={'px-5 text-third'}>Contact us</NavLink>
            
        </div>
        <div className='px-7'>
            {
                userDetails?(

                     <button onClick={logout} className="w-[179px] h-[40px] bg-primary-dull rounded-sm text-white">
                       Logout
                    </button>

                ):(
                    <NavLink to="/userlogin">
                        <button  className="w-[179px] h-[40px] bg-primary-dull rounded-sm text-white">
                           Login
                        </button>
                        
                    </NavLink>
                    

                )
            }
        </div>
    </div>
  )
}

export default Nav