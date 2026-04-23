import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import axios from 'axios'


const CategorySubmit = () => {
  const { state } = useLocation() ///it is comming from categoryDetail.jsx 

 

  const{userDetails}=useAppContext()

  //console.log(state)


  const navigate = useNavigate()


  const pro = state?.product

   const isOutOfStock = pro?.qty <= 0

   
  console.log(pro)
  console.log(userDetails)

  const MIN_ORDER = 25
  const [qty, setQty] = useState(MIN_ORDER)
  const [ordered, setOrdered] = useState(false)

  if (!pro) return (
    <div className="text-center mt-20 text-xl">
      No product selected.{' '}
      <button className="text-green-700 underline" onClick={() => navigate(-1)}>Go back</button>
    </div>
  )

  const total = qty * Number(pro.rate)

  const handleQty = (val) => {
    const n = Math.max(MIN_ORDER, Number(val) || MIN_ORDER)
    setQty(n)
  }

  const [form,setform]=useState({
    category:pro.category,
    item:pro.item,
    weight:qty,
    dropout:userDetails?.location || null,
    productid:pro._id

  })

  useEffect(() => {
      setform(prev => ({
        ...prev,
        weight: qty
      }))
    }, [qty])


   

     useEffect(() => {
      if (!userDetails) return;

      setform(prev => ({
        ...prev,
        dropout: userDetails.location
      }));
    }, [userDetails]);

    if (!pro ) {
  return (
    <div className="text-center mt-20 text-xl">
      Loading...
    </div>
  )
}





  const hello=async()=>{
   
     
            try{
                const res=await axios.post(`${import.meta.env.VITE_API_URL}/api/seller/orderplace`,form,{
                     withCredentials: true, // needed if backend sets cookie
                     headers: { 'Content-Type': 'application/json' }
                })
                if(res.data.success){
                     alert('order place success!');
    
    
    
    
    
                     
                }else {
                    alert(res.data.message || 'categorysubmit failed')
                }
    
    
            }catch(err){
                console.error(err)
            }
      }

  return (
    <div className="max-w-4xl mx-auto mt-10 px-4">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-500 mb-6 hover:text-gray-800">
        ← Back
      </button>

      <div className="flex flex-col md:flex-row gap-8">

        {/* LEFT — image + info */}
        <div className="flex-1 rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-green-50 flex items-center justify-center h-64">
            <img src={pro.photo} alt={pro.item} className="h-52 object-contain" />
          </div>
          <div className="p-5 space-y-2">
            <h2 className="text-2xl font-semibold capitalize">{pro.item}</h2>
            <div className="flex gap-2">
              <span className="bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full capitalize">
                {pro.category}
              </span>
              <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full">
                Fresh
              </span>
            </div>
            <p className="text-sm text-gray-500">Seller Name: <span className="text-gray-800">{pro.sellerId?.name || "no addreess"}</span></p>
            <p className="text-sm text-gray-500">Location: <span className="text-gray-800 capitalize">{pro.sellerId?.location?.address || "no address"}</span></p>
          </div>
        </div>

        {/* RIGHT — order form */}
        <div className="flex-1 rounded-xl border border-gray-200 p-6 space-y-5">
          <h3 className="text-lg font-semibold">Order summary</h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500">Rate</p>
              <p className="text-xl font-semibold">₹{pro.rate}<span className="text-xs font-normal text-gray-400">/kg</span></p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500">Min. order</p>
              <p className="text-xl font-semibold">{MIN_ORDER}<span className="text-xs font-normal text-gray-400"> kg</span></p>
            </div>
          </div>

          {/* Qty selector */}
          <div>
            <label className="text-sm text-gray-500 block mb-2">Quantity (kg)</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleQty(qty - 1)}
                className="w-9 h-9 rounded-lg border border-gray-300 text-xl leading-none"
              >−</button>
              <input
                type="number"
                value={qty}
                min={MIN_ORDER}
                onChange={e => handleQty(e.target.value)}
                className="w-16 text-center border border-gray-300 rounded-lg py-1 text-base"
              />
              <button
                onClick={() => handleQty(qty + 1)}
                className="w-9 h-9 rounded-lg border border-gray-300 text-xl leading-none"
              >+</button>
            </div>
          </div>

          {/* Price breakdown */}
          <div className="border-t pt-4 space-y-1">
            <div className="flex justify-between text-sm text-gray-500">
              <span>{qty} kg × ₹{pro.rate}</span>
              <span>₹{total}</span>
            </div>
            <div className="flex justify-between font-semibold text-base">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>

          <button
            disabled={ordered || isOutOfStock}
            onClick={() => {setOrdered(true),hello()}}
            className={`w-full py-3 rounded-lg text-white font-medium transition-colors ${
              ordered ? 'bg-green-900' : 'bg-green-700 hover:bg-green-800'
            }`}
          >
            {  isOutOfStock  ?   "OUT OF STOCK"  :      ordered   ? 'Order placed!' : 'Confirm order'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CategorySubmit