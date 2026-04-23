import React, { useEffect, useRef, useState } from 'react'
import { assets } from '../assets/assets'
import axios from 'axios';

const UserRegister = () => {


    const [form,setform]=useState({
        email:'',
        username:'',
        name:'',
        password:'',
        phone:'',
        location:{
            address: '',
            lat: null,
            lng: null

          }
    })

     const inputRef = useRef(null);

    const handleChange = e =>{
        setform(prev=>({...prev,[e.target.name]:e.target.value}))
    }

    const handleInput= e =>{
        setform(prev=>({
            ...prev,
            location:{
                ...prev.location,
                address:e.target.value
            }
        }))
    }

    const handleSubmit=async(e)=>{
        e.preventDefault()
        try{
            const res=await axios.post(`${import.meta.env.VITE_API_URL}/api/user/registeruser`,form,{
                 withCredentials: true, // needed if backend sets cookie
                 headers: { 'Content-Type': 'application/json' }
            })
            if(res.data.success){
                 alert('Registered!');
                 setform({
                        email: '',
                        username: '',
                        name: '',               //clears the form after submit
                        password: '',
                        phone: '',
                        location: {
                        address: '',
                        lat: null,
                        lng: null
                        }
                    });
            }

        }catch(err){
            console.error(err)
        }
    }


     useEffect(() => {
                    const script = document.createElement('script');
                    script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_API}&libraries=places`;
                    script.async = true;
                    script.onload = () => {
                    const autocomplete = new window.google.maps.places.Autocomplete(inputRef.current);
                    
                    autocomplete.addListener('place_changed', () => {
                        const place = autocomplete.getPlace();
                        console.log('Selected place:', place);
    
                        if (place.geometry) {
                            const locationData = {
                            address: place.formatted_address,
                            lat: place.geometry.location.lat(),
                            lng: place.geometry.location.lng()
                            };
    
                            
                            setform(prev => ({
                                ...prev,
                                location: {
                                    address: locationData.address,
                                    lat: locationData.lat,
                                    lng: locationData.lng
                                }
                                }));
                           
    
                           
                        }
                        });
                    
                    };
                    document.head.appendChild(script);
                }, []);

  return (
    <div className='min-h-screen bg-gray-900 flex flex-col  items-center'>
        <div className='items-center flex justify-center '>
            <img src={assets.logo} className='w-50 h-50 rounded-full mt-10' alt="" />
        </div>

        <form onSubmit={handleSubmit} className='bg-gray-800 p-8 rounded-xl shadow-lg w-[450px] flex flex-col items-center gap-6 mt-5'>
            
            <div className='flex flex-col'>
                <label className='"block text-sm/6 font-medium text-gray-100'>Email : </label>
                <input name='email' value={form.email} onChange={handleChange} className='block w-70 rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6' />
            </div>
            <div className='flex flex-col'>
                <label className='"block text-sm/6 font-medium text-gray-100'>Username : </label>
                <input name='username' value={form.username} onChange={handleChange} className='block w-70 rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6' />
            </div>
            <div className='flex flex-col'>
                <label className='"block text-sm/6 font-medium text-gray-100'>Full name : </label>
                <input name='name' value={form.name} onChange={handleChange} className='block w-70 rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6' />
            </div>
            <div className='flex flex-col'>
                <label className='"block text-sm/6 font-medium text-gray-100'>Password : </label>
                <input name='password' value={form.password} onChange={handleChange} className='block w-70 rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6' />
            </div>
            <div className='flex flex-col'>
                <label className='"block text-sm/6 font-medium text-gray-100'>Phone no : </label>
                <input name='phone' value={form.phone} onChange={handleChange} className='block w-70 rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6' />
            </div>
            <div className='flex flex-col'>
                <label className='"block text-sm/6 font-medium text-gray-100'>Location : </label>
               <input ref={inputRef}  value={form.location.address} name='location' onChange={handleInput} className='block w-70 rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6' />
            </div>
            <div className='w-full flex place-content-center items-center'>
                <button type='submit' className='p-2 bg-green-500 text-white rounded'>Submit</button>
            </div>
        </form>

        
        
    </div>
  )
}

export default UserRegister