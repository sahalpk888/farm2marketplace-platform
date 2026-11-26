import React, { useState } from 'react'
import { useAppContext } from '../../context/AppContext';
import axios from 'axios';

const Seller_add = () => {
 
     const [form,setForm]=useState({
      category:'',
      item:'',
      qty:'',
      rate:'',
      image:null
      
      
    })

    const [ok,setOk]=useState(false);
     const [loading, setLoading] = useState(false);
     const[data,setData]=useState(null)
 

    const{items,setItems,navigate}=useAppContext()
    
   


    
const categoryData = {
  Vegetables: ["Tomato", "Potato", "Onion", "Carrot", "Cabbage", "Spinach", "Brinjal", "Bitter Gourd", "Drumstick", "Lady Finger"],
  Fruits: ["Apple", "Orange", "Mango", "Banana", "Grapes", "Papaya", "Watermelon", "Pomegranate", "Guava", "Pineapple"],
  Electronics: ["Mobile Phone", "Laptop", "Tablet", "Headphones", "Charger", "Power Bank", "Smart Watch", "Speaker", "Camera", "TV"],
  Dairy: ["Milk", "Curd", "Butter", "Paneer", "Cheese", "Ghee", "Cream", "Lassi"],
  Grains: ["Rice", "Wheat", "Maize", "Barley", "Oats", "Millet", "Sorghum", "Quinoa"],
  Spices: ["Chilli", "Turmeric", "Cumin", "Coriander", "Pepper", "Cardamom", "Cloves", "Cinnamon"],
};

const categoryIcons = {
  Vegetables: "🥦",
  Fruits: "🍎",
  Electronics: "📱",
  Dairy: "🥛",
  Grains: "🌾",
  Spices: "🌶️",
};

const navItems = [
  { label: "Add product", icon: "➕", key: "add" },
  { label: "Manage product", icon: "📋", key: "manage" },
  { label: "Order", icon: "🛒", key: "order" },
  { label: "History", icon: "🕐", key: "history" },
  { label: "Chat", icon: "💬", key: "chat" },
  { label: "Settings", icon: "⚙️", key: "settings" },
];

const locations = [
  "Mumbai", "Delhi", "Bengaluru", "Chennai", "Kolkata",
  "Hyderabad", "Pune", "Ahmedabad", "Jaipur", "Lucknow",
  "Kochi", "Coimbatore", "Nagpur", "Indore", "Bhopal",
];

const hello=async()=>{

  setOk(true)  // for making button disable after clicking one time


  console.log(form)
  //setItems(prev => [...prev, form])

 try{

          const formData = new FormData();


          formData.append("category", form.category);
          formData.append("item", form.item);
          formData.append("qty", form.qty);
          formData.append("rate", form.rate);
          formData.append("image", form.image); // ⚠️ must match upload.single("image")

            const res=await axios.post(`${import.meta.env.VITE_API_URL}/api/seller/selleradd`,formData,{
                 withCredentials: true,
                  headers: {  "Content-Type": "multipart/form-data" }
                 
            })
            if(res.data.success){
                 alert('Item added!');
                 setForm("")
                 navigate('/seller/track')
                 
            }
              
  
          


  
  }catch(err)
  {
                console.error(err)
                alert('failed')
    }
}

const handleSubmit=(e)=>{
  const{name,value}=e.target
  setForm({...form,[name]:value})

}

const handleImage=(e)=>{
  setForm({...form,image:e.target.files[0]})

}

const getRate=async()=>{
  console.log(form.item);

  setLoading(true);
   try{
                const res=await axios.post(`${import.meta.env.VITE_API_URL}/api/ai/getprice`,{product:form.item},{
                     withCredentials: true, // needed if backend sets cookie
                     headers: { 'Content-Type': 'application/json' }
                })
                if(res.data.success){
                     
                     console.log(res.data.suggested_price)
                     setLoading(false)
                     setData(res.data.suggested_price)
    
    
    
    
    
                     
                }else {
                    alert(res.data.message || ' failed')
                }
    
    
            }catch(err){
                console.error(err)
            }
}


  
  return (
    <div className='flex flex-col   w-screen overflow-hidden bg-gray-100 font-sans pb-20'>
      <div className='flex w-full justify-center'>
        <h1 className='text-center text-2xl mt-10 font-bold'>Add your product</h1>
      </div>

      <form action="" className='grid grid-col-3 h-full'>

        <div className='flex flex-col ml-5 mt-10'>
              <div>
                <h3 className="text-base font-bold text-gray-800">1️⃣ Upload Image of your Farm</h3> 
              </div>


              <div className='mt-10 grid grid-cols-3 gap-5 '>
                 {form.image ? (
                        <img
                            src={URL.createObjectURL(form.image)}   //for view the image after click upload.
                            alt="preview"
                            className="mt-4 w-40 h-30 object-cover rounded border"
                        />
                    ):(
                           <label className='w-40  h-40 rounded-sm border border-dashed p-6 '>
                                <input type='file' className='border' hidden  onChange={handleImage}/>
                                Upload the image
                            </label>

                    )}

                    
              </div>




        </div>
        <div className='flex flex-col ml-5 mt-10'>
              <div>
                <h3 className="text-base font-bold text-gray-800">2️⃣ Select Category</h3> 
              </div>


              <div className='mt-10 grid grid-cols-3 gap-5 '>
                  {
                      Object.keys(categoryData).map((pro)=>(
                        <button type='button'   onClick={()=>setForm((prev)=>({...prev,category:pro.toLowerCase()}))} className={`flex flex-col items-center gap-2 py-5 px-2 rounded-2xl border-2 transition-all cursor-pointer
                                    ${form.category === pro.toLowerCase()
                                      ? "border-green-500 bg-green-50 shadow-sm"
                                      : "border-gray-200 bg-gray-50 hover:border-green-300 hover:bg-green-50"}`}>{pro}</button>
                      ))
                    }

                    
              </div>




        </div>

       {
        form.category?(
           <div className='flex flex-col ml-5 mt-10'>
            <div>
                  <h3 className="text-base font-bold text-gray-800">3️⃣ Select Type</h3> 
            </div>

            <div className='mt-10 grid grid-cols-4 gap-5 '>
                {
              (form.category?categoryData[ form.category.charAt(0).toUpperCase() + form.category.slice(1)]  :   []   ).map((pro)=>(
                <button type='button' onClick={()=>setForm((prev)=>({...prev,item:pro.toLowerCase()}))} className={`flex flex-col w-50  items-center gap-2 py-4 px-2 rounded-2xl border-2 transition-all cursor-pointer
                                      ${form.item === pro.toLowerCase()
                                        ? "border-green-500 bg-green-50 shadow-sm"
                                        : "border-gray-200 bg-gray-50 hover:border-green-300 hover:bg-green-50"}`}
                >
                  {pro}
                </button>

              ))
              
            }



            </div>
           


        </div>
        ):null
       }



  
        {
          form.item?
          (
            <div className='flex ml-5 justify-self-start gap-20 mt-10'>
                      <div className='flex flex-col'>
                              <h3 className="text-base font-bold text-gray-800">4️⃣ Quantity</h3> 
                              <label className='mt-5'>Enter Total Quantity :</label>
                              <input type='number' name='qty' value={form.qty} onChange={handleSubmit} className="flex-1 min-w-0 px-3 py-2.5 border border-gray-300 rounded-r-xl text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"/>
                        </div>
                      <div className='flex flex-col'>
                              <h3 className="text-base font-bold text-gray-800">5️⃣ Rate</h3> 
                              <label className='mt-5'>Enter Rs per kg :</label>
                              <input type='number' name='rate' value={form.rate} onChange={handleSubmit} className="flex-1 min-w-0 px-3 py-2.5 border border-gray-300 rounded-r-xl text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100" />
                        </div>

                        { data ?(
                          
                          <div className='bg-green-200 rounded-lg w-100 text-center items-center flex justify-center gap-3 flex-col'>
                                  <p className='font-bold'>Suggested price is: {data} rs</p>
                              
                            </div>

                        ):loading ?(
                          
                            <div className=' w-100 bg-red-100 text-center items-center flex justify-center  flex-col '>
                                 <p className='flex   p-5'>Loading</p>
                                  <div className="w-9 h-9 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin" />
                            </div>
                            

                           
                        ):(
                           <div className='bg-green-200 rounded-lg w-100 text-center items-center flex justify-center gap-3 flex-col'>
                                  <p className='font-bold'>Didn't know the real rate?</p>
                                  <button className='bg-blue-400 font-semibold rounded-lg w-40 ' onClick={getRate}>Price Suggestion</button>
                            </div>
                        )
                        }
                   
                        


              </div>
              
          )
          :
          null
        }
        

         


        
       

          
        



      </form>
      {
        form.rate && form.qty?(
          <button type='button' disabled={ok} onClick={hello} className={` bubble-btn ml-5 mt-10  ${ok?'bg-gray-600':'bg-green-600'}`} >Submit</button>
        )
        :
        null
      }
      
      
        

        

        
        
    </div>
  )
}

export default Seller_add