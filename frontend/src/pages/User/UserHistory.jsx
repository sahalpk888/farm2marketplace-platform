import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useAppContext } from '../../context/AppContext'

const UserHistory = () => {
  const { userDetails } = useAppContext()

  const [orders, setOrders] = useState([])
  const [secondorders,setSecondOrders]=useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!userDetails?._id) return

    const loadOrderHistory = async () => {
      try {
        setLoading(true)
        setError(null)

        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/orderhistory/${userDetails._id}`
        )

        console.log('📦 Order history:', res.data)
        setSecondOrders(res.data || [])
      } catch (err) {
        console.error('❌ Failed to load order history:', err)
        setError('Failed to load order history')
      } finally {
        setLoading(false)
      }
    }


    const hello=async()=>{
      try{

        const resp=await axios.get(`${import.meta.env.VITE_API_URL}/api/seller/userhistory`, {withCredentials: true,});
        setOrders(resp.data)
        console.log(resp)




      }catch(err){
        console.log(err)
      }
    }



    loadOrderHistory()
    hello()
  }, [userDetails?._id])



  // 🔄 Loading state
  if (loading) {
    return (
      <div className="flex justify-center mt-10">
        <p className="text-xl">Loading order history...</p>
      </div>
    )
  }

  // ❌ Error state
  if (error) {
    return (
      <div className="flex justify-center mt-10">
        <p className="text-xl text-red-600">{error}</p>
      </div>
    )
  }

 
  return (
    <div>
      <h1 className="text-3xl text-center mt-6 font-bold">
        Order History
      </h1>

      <div className="flex justify-center mt-10 overflow-x-auto">
        <table className="table-auto border-collapse border border-gray-400 m-5">
          <thead>
            <tr className="bg-gray-300">
              <th className="px-4 py-2 border">Order ID</th>
              <th className="px-4 py-2 border">Items</th>
              <th className="px-4 py-2 border">qty (kg)</th>
     
              <th className="px-4 py-2 border">Address</th>
              <th className="px-4 py-2 border">Seller Name</th>
              
              <th className="px-4 py-2 border">Driver ID</th>
              <th className="px-4 py-2 border">Number Plate</th>
              <th className="px-4 py-2 border">Amount</th>
              <th className="px-4 py-2 border">Status</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order, index) => (
              <tr
                key={order._id || index}
                className="bg-white text-center"
              >
                <td className="px-4 py-2 border">
                  {order.orderId}
                </td>
                <td className="px-4 py-2 border">
                  {order.item || 'N/A'}
                </td>
                
                <td className="px-4 py-2 border">
                  {order.weight || 'N/A'}
                </td>
                
                <td className="px-4 py-2 border">
                  {order.dropout.address}
                </td>
                <td className="px-4 py-2 border">
                  {order.sellerId.name || "NOT Assigned"}
                </td>
             
                <td className="px-4 py-2 border">
                  {order.driverId || 'Not Assigned'}
                </td>
                <td className="px-4 py-2 border">
                  {order.numberplate || 'N/A'}
                </td>
                <td className="px-4 py-2 border">
                  ₹{order.totalprice || 'N/A'}
                </td>
                <td className="px-4 py-2 border">
                  <span
                    className={`px-2 py-1 rounded text-sm ${
                      order.status === 'ACCEPTED'
                        ? 'bg-green-200 text-green-800'
                        : order.status === 'COMPLETED'
                        ? 'bg-blue-200 text-blue-800'
                        : 'bg-gray-200 text-gray-800'
                    }`}
                  >
                    {order.status || 'UNKNOWN'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default UserHistory
