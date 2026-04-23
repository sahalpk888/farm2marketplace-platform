import React from 'react'
import { Navigate, useParams } from 'react-router-dom'
import Productcard from './Productcard';

const CategoryItem = () => {


     const{category}=useParams()

     


    const categoryData = {
            vegetables: ["Tomato", "Potato", "Onion", "Carrot", "Cabbage", "Spinach", "Brinjal", "BitterGourd", "Drumstick", "LadyFinger"],
            fruits: ["Apple", "Orange", "Mango", "Banana", "Grapes", "Papaya", "Watermelon", "Pomegranate", "Guava", "Pineapple"],
            electronics: ["Mobile Phone", "Laptop", "Tablet", "Headphones", "Charger", "Power Bank", "Smart Watch", "Speaker", "Camera", "TV"],
            dairy: ["Milk", "Curd", "Butter", "Paneer", "Cheese", "Ghee", "Cream", "Lassi"],
            grains: ["Rice", "Wheat", "Maize", "Barley", "Oats", "Millet", "Sorghum", "Quinoa"],
            spices: ["Chilli", "Turmeric", "Cumin", "Coriander", "Pepper", "Cardamom", "Cloves", "Cinnamon"],
            };

   




  return (
    <div className='mt-10 grid grid-cols-4 gap-5 justify-items-center '>
         {
            categoryData[category].map((pro)=>(
                <Productcard name={pro} sahal={`${category}/${pro}`} />
                

            ))
         }
         
    </div>
  )
}

export default CategoryItem