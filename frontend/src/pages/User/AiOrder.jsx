import axios from 'axios';
import React, { useState } from 'react'
import { assets } from '../../assets/assets';

const AiOrder = () => {

     const [text, setText] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit=async()=>{
    
    if (!text.trim()) {
        setError("Please enter your requirement");
        return;
    }

    try{
         setLoading(true);
      setError("");
      setOrders([]);

      const res=await axios.post(`${import.meta.env.VITE_API_URL}/api/ai/aiorder`,{text},{
        withCredentials: true, // needed if backend sets cookie
                     headers: { 'Content-Type': 'application/json' }
      });
       const data = res?.data;

      if (!data.success) {
        throw new Error(data.message || "Something went wrong");
      }

      setOrders(data.orders);
      

    }catch(err){
        console.error(err);
  setError(err.response?.data?.message || err.message);

    } finally {
    setLoading(false);
    }
  }


  return (


    <div className='w-full max-w-xl mx-auto px-4 py-8 flex flex-col items-center '>
        

        <h2 className="text-2xl font-bold mb-4 text-gray-800">
          🧠 AI Order Assistant
        </h2>

        <textarea
          rows="4"
          placeholder="Example: I need 32kg apple under 60rs/kg and 40kg onion under 20rs/kg"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
        />

         <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
        >
          {loading ? "Processing..." : "Generate & Place Order"}
        </button>


        {error && (
          <p className="text-red-500 mt-3 text-sm">{error}</p>
        )}





         {orders.length > 0 && (
  <div className="mt-6 w-full">

    <h3 className="text-lg font-semibold mb-3 text-gray-700">
      ✅ Orders Created
    </h3>

    <div className="flex flex-col gap-4">

      {orders.map((order) => (
        <div
          key={order._id}
          className="bg-white border rounded-xl shadow p-4"
        >

          <h3 className="font-bold text-lg text-green-600">
            {order.item}
          </h3>

          <p className="text-sm text-gray-500">
            Order ID: {order.orderId}
          </p>

          <div className="mt-3 space-y-2 text-gray-700">

            <p>
              <strong>Quantity:</strong> {order.weight} kg
            </p>

            <p>
              <strong>Price per kg:</strong> ₹{order.rate}
            </p>

            <p>
              <strong>Total Price:</strong> ₹{order.totalprice}
            </p>

            <p>
              <strong>Category:</strong> {order.category}
            </p>

            <p>
              <strong>Status:</strong>
              <span className="text-green-600 font-semibold ml-2">
                {order.status}
              </span>
            </p>

            <p>
              <strong>Pickup:</strong> {order.pickup?.address}
            </p>

            <p>
              <strong>Drop Location:</strong> {order.dropout?.address}
            </p>

          </div>

        </div>
      ))}

    </div>
  </div>
)}


    </div>
  )
}

export default AiOrder