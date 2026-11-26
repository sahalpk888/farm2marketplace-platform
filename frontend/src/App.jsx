import { useEffect, useState } from 'react'
import Nav from './component/Nav'
import MainBanner from './component/MainBanner'
import BottomBanner from './component/BottomBanner'
import Register from './pages/Register'
import { Route,Routes } from 'react-router-dom'
import Home from './pages/Home'
import DriverRegister from './pages/driverRegister'
import Ocr from './pages/Ocr'
import OcrPage from './pages/OcrPage'
import Dashboard from './pages/Dashboard'
import Orders from './pages/Orders'
import Payment from './pages/Payment'
import Customersupport from './pages/Customersupport'
import HomeAdmin from './pages/HomeAdmin'
import UserPage from './pages/User/UserPage'
import UserOrder from './pages/User/UserOrder'


import TestUser from './pages/User/testUser'
import TestDriver from './pages/User/testDriver'
import MapUser from './pages/User/MapUser'

import { LoadScript } from "@react-google-maps/api";
import UberStyleNavigation from './pages/User/UberStyleNavigation'
import User_track from './pages/User/User_track'
import UserChat from './pages/User/UserChat'
import UserSetting from './pages/User/UserSetting'
import UserHistory from './pages/User/UserHistory'
import UserLogin from './component/UserLogin'
import UserRegister from './component/UserRegister'
import { useAppContext } from './context/AppContext'
import axios from 'axios' // 🔥 This was missing!
import SellerPage from './pages/seller/SellerPage'
import Seller_add from './pages/seller/Seller_add'
import Seller_order from './pages/seller/Seller_order'
import Seller_history from './pages/seller/Seller_history'

import Seller_setting from './pages/seller/Seller_setting'
import Seller_track from './pages/seller/Seller_track'
import SellerLogin from './component/SellerLogin'
import SellerRegister from './component/SellerRegister'
import SellerProtect from './component/SellerProtect'
import CategoryItem from './component/CategoryItem'
import CategoryDetail from './component/CategoryDetail'
import CategorySubmit from './component/CategorySubmit'
import UserBrowse from './pages/User/UserBrowse'
import Notification from './pages/User/Notification'
import AiOrder from './pages/User/AiOrder'






function App() {
   const { setUserdetails, userDetails,setSellerdetails,navigate,setAuthChecked,authChecked,setAuthSellerChecked} = useAppContext()
  


  // ⛔ BLOCK rendering until auth is checked
  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    )
  }
 

  return (
    <div>
      
      <Nav/>
      
      <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_API}>
      <Routes>
        <Route path='/'  element={<Home/>}  />
        <Route path='/register'  element={<Register/>}  />
        <Route path='/registerdriver'  element={<DriverRegister/>}  />
        <Route path='/ocr'  element={<Ocr/>}  />
        <Route path='/ocrpage'  element={<OcrPage/>}  />
         <Route path="/mapuser" element={<MapUser/>} />
         <Route path="/userlogin" element={<UserLogin/>} />
         <Route path="/userregister" element={<UserRegister/>} />
         <Route path="/sellerlogin" element={<SellerLogin/>} />
         <Route path="/sellerregister" element={<SellerRegister/>} />
         <Route path="/product/:category" element={<CategoryItem/>} />
         <Route path="/product/:category/:item" element={<CategoryDetail/>} /> 
         <Route path="/order/:item" element={<CategorySubmit/>} /> 


        <Route path='/admin/:driverId'  element={<Dashboard/>}  >
            <Route index  element={<HomeAdmin/>}/>
            <Route path='orders'  element={<Orders/>}/>
            <Route path='payment'  element={<Payment/>}/>
            <Route path='customersupport'  element={<Customersupport/>}/>
        </Route>

        <Route path='/user'  element={<UserPage/>}  >
             <Route index  element={<UserOrder/>}/>
              <Route path='order'  element={<User_track/>}/>
             <Route path='history'  element={<UserHistory/>}/>
             <Route path='notify'  element={<Notification/>}/>
             <Route path='ai'  element={<AiOrder/>}/>
              <Route path='userchat'  element={<UserChat/>}/>
              <Route path='settings'  element={<UserSetting/>}/>
              <Route path='browse'  element={<UserBrowse/>}/>
              {/* 88888888888888 */}
             
              
        </Route>

        <Route path='/seller'  element={ <SellerProtect><SellerPage/></SellerProtect>}  >
             <Route index  element={<Seller_add/>}/>
              <Route path='track'  element={<Seller_track/>}/>
              <Route path='order'  element={<Seller_order/>}/>
             <Route path='history'  element={<Seller_history/>}/>
     
              <Route path='settings'  element={<Seller_setting/>}/>
              {/* 88888888888888 */}
             
              
        </Route>
        
        <Route>
           <Route path="/testuser" element={<TestUser/>} />
           <Route path="/testdriver/:driverId" element={<TestDriver/>} />
            <Route path="/route" element={<UberStyleNavigation/>} />

          

           
        </Route>
        

      </Routes>
      </LoadScript>
    </div>
  )
}

export default App
