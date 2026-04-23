import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
import Productcard from './Productcard'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import { useEffect } from 'react'
import axios from 'axios'

const CategoryDetail = () => {
  const { item } = useParams()
  const { navigate } = useAppContext()
  const [fil, setFil] = useState([])

  const names = [
    { sellerid: '899292929', category: 'fruits', item: 'apple', location: 'Kochi', rate: '23' },
    { sellerid: '899292929', category: 'fruits', item: 'apple', location: 'Kochi', rate: '23' },
    { sellerid: '899292929', category: 'fruits', item: 'apple', location: 'Kochi', rate: '23' },
    { sellerid: '899292929', category: 'fruits', item: 'apple', location: 'Kochi', rate: '23' },
    { sellerid: '899292929', category: 'fruits', item: 'apple', location: 'Kochi', rate: '23' },
    { sellerid: '899292929', category: 'fruits', item: 'apple', location: 'Kochi', rate: '23' },
    { sellerid: '899292929', category: 'fruits', item: 'apple', location: 'Kochi', rate: '23' },
    { sellerid: '899292929', category: 'fruits', item: 'apple', location: 'Kochi', rate: '23' },
    { sellerid: '89923229', category: 'vegetables', item: 'onion', location: 'bangalore', rate: '63' },
    { sellerid: '23239292929', category: 'fruits', item: 'apple', location: 'Mahe', rate: '77' },
    { sellerid: '5667292929', category: 'vegetables', item: 'onion', location: 'bangalore', rate: '88' },
    { sellerid: '87797292929', category: 'fruits', item: 'apple', location: 'Kochi', rate: '63' },
    { sellerid: '97867592929', category: 'vegetables', item: 'onion', location: 'Mahe', rate: '25' },
    { sellerid: '6575892929', category: 'fruits', item: 'apple', location: 'Hyderbad', rate: '76' },
  ]

  const [name,setName]=useState([])

  useEffect(()=>{

    const fetch= async()=>{
          try{
              const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/seller/itemdisplay/${item}`,{
                      withCredentials: true
                    });

              console.log(res)
              setName(res.data)


            }catch(err){
              console.log(err)
            }
    }

    fetch()

  },[item])

  const ok = name.filter((pop) => pop.item === item && pop.qty>0)

  console.log(import.meta.env.VITE_API_URL);

  return (
    <div className='grid grid-cols-4 gap-10 mt-10 px-6 '>
      {ok.length > 0 ? (
        ok.map((pro) => (
          <div
            key={pro.sellerid}
            className='w-72  bg-white border border-gray-200 rounded-xl overflow-hidden'
          >
            {/* top color strip with item icon area */}
          <div className="w-full h-48 bg-green-50 flex items-center justify-center p-2">
            <img
              src={pro.photo}
              alt={pro.item}
              className="max-h-full max-w-full object-contain"
            />
          </div>

            <div className='p-3 space-y-2'>
              {/* name + category badge */}
              <div className='flex items-center justify-between'>
                <p className='font-medium text-gray-800'>
                  {pro.item.charAt(0).toUpperCase() + pro.item.slice(1)}
                </p>
                <span className='text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full'>
                  {pro.category.charAt(0).toUpperCase() + pro.category.slice(1)}
                </span>
              </div>

              {/* seller id */}
              <p className='text-xs text-gray-400'>
                Seller ID: <span className='text-gray-600 font-mono'>{pro.sellerId?._id}</span>
              </p>

              {/* location */}
              <p className='text-xs text-gray-500'>
                📍 {pro.sellerId?.location?pro.sellerId.location.address.charAt(0).toUpperCase() + pro.sellerId.location.address.slice(1):"NO Location"}
              </p>

              {/* rate + button */}
              <div className='flex items-center justify-between pt-2 border-t border-gray-100'>
                <p className='text-gray-800'>
                  <span className='text-lg font-semibold'>₹{pro.rate}</span>
                  <span className='text-xs text-gray-400'>/kg</span>
                </p>
                <button
                  className='bg-green-700 hover:bg-green-800 text-white text-xs px-3 py-1.5 rounded-lg transition-colors'
                  onClick={() => navigate(`/order/${pro.item}`, { state: { product: pro } })}    ///here "state" we can passs details in url without showing it in url link and pass data
                >
                  Order
                </button>
              </div>
            </div>
          </div>
        ))
      ) : (
        <p className='text-2xl ml-5'>NO PRODUCT FOUND</p>
      )}
    </div>
  )
}

export default CategoryDetail