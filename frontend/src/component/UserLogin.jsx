import React, { useEffect, useState } from 'react'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import axios from 'axios'

const UserLogin = () => {
    const { navigate,setUserdetails,userDetails } = useAppContext()
     const [form,setform]=useState({
            email:'',
            password:''
        })
        const [shouldNavigate, setShouldNavigate] = useState(false)


    const next=()=>{
        navigate('/userregister')

        
    }


    useEffect(() => {
    if (shouldNavigate && userDetails?._id) {
        // NOW userDetails is actually loaded!
        navigate('/user/settings')
        setShouldNavigate(false)
    }
}, [userDetails, shouldNavigate])




    const handleChange = e =>{
        setform(prev=>({...prev,[e.target.name]:e.target.value}))
    }

    const handleSubmit=async(e)=>{
        e.preventDefault()
        try{
            const res=await axios.post(`${import.meta.env.VITE_API_URL}/api/user/loginuser`,form,{
                 withCredentials: true, // needed if backend sets cookie
                 headers: { 'Content-Type': 'application/json' }
            })
            if(res.data.success){
                 alert('Login success!');

                 const useres=await axios.get(`${import.meta.env.VITE_API_URL}/api/user/userauth`,{withCredentials:true})

                 if(useres.data.success){
                    console.log('👤 About to save user to context:', useres.data.user) 
                    //setuserlogin(useres.data.user)   ///in usercontroller for userauth we used const user=await User.findById(userId).select('-password') return res.json({success:true,user}) for getting details.so we here use user
                    setUserdetails(useres.data.user) ///in usercontroller for userauth we used user= for getting details.so we here use user
                     console.log('✅ User saved to context')
                    setform({
                        email: '',
                        password: '',
                    });
                    
                 setUserdetails(useres.data.user)
setShouldNavigate(true)
                 }





                 
            }else {
                alert(res.data.message || 'Login failed')
            }


        }catch(err){
            console.error(err)
        }
    }


  return (
    <div className='min-h-screen bg-gray-900 flex flex-col  items-center'>
        <div className='items-center flex justify-center '>
                    <img src={assets.logo} className='w-50 h-50 rounded-full mt-10' alt="" />
        </div>
        
        <form onSubmit={handleSubmit}  className='bg-gray-800 p-8 rounded-xl shadow-lg w-[450px] flex flex-col items-center gap-6 mt-5'>
                    
                <div className='flex flex-col'>
                    <label className='"block text-sm/6 font-medium text-gray-100'>Email : </label>
                    <input name='email' value={form.email}  onChange={handleChange} className='block w-70 rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6' />
                </div>
                <div className='flex flex-col'>
                    <label className='"block text-sm/6 font-medium text-gray-100'>Password : </label>
                    <input name='password' value={form.password} onChange={handleChange}  className='block w-70 rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6' />
                </div>

                <div className='w-full flex place-content-center items-center'>
                    <button type='submit' className='p-2 bg-green-500 text-white rounded'>Submit</button>
                </div>
        </form>
        

   

            <p class="mt-10 text-center text-sm/6 text-gray-400">
            Not a member?
            <a onClick={next} class="font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer">create account</a>
            </p>
        
    </div>
  )
}

export default UserLogin