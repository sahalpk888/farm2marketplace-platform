import React from 'react'
import Productcard from '../../component/Productcard'


const UserBrowse = () => {
   const items=[
          {name:'Fruits'},
          {name:'Vegetables'},
          {name:'Electronics'},
          {name:'Dairy'},
          {name:'Grains'},
          {name:'Spices'}
      ]
    return (
      <div className='mt-10 min-h-full pb-10 w-full'>
         <div className='flex justify-center'>
              <h1 className='text-4xl  font-bold text-center bg-red-100 w-50  '>Category :</h1>
         </div>
  
         <div className='grid grid-cols-3 mt-5'>
            {
          items.map((pro)=>(
              <div className='flex justify-evenly mt-10'>
                  <Productcard name={pro.name} sahal={pro.name}    />
              </div>
          ))
         }
         </div>
          
      </div>
    )
}

export default UserBrowse