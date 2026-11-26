import Seller from "../models/seller.js";
import sellerOrder from "../models/seller_order.js";
import sellerProduct from "../models/seller_product.js";
import User from "../models/user.js";
import { parseUser } from "../service/aiParser.js";
import axios from "axios";



export const aiOrder=async(req,res)=>{
    try{

        const {text}=req.body;

        const userId=req.userId;


   

        // 🔥 THIS LINE IS MUST (you mentioned)
        const items=await parseUser(text);

         console.log("Parsed Items:", items); // debug

        //////////////////////////////////////////////////


             let totalorder=[]

         /////////////////////////////////////////////

         for (const item of items){

            const product=await sellerOrder.find({
                item:item.item,
                rate:{$lte:item.rate},
              
            });

           

             if (product.length === 0) continue;



             const best = product.sort((a, b) => a.rate - b.rate)[0];
               console.log("Best product:", best);
              console.log("Best sellerId:", best.sellerId);


           

             const pickup=await Seller.findById(best.sellerId);
            const [lng, lat] = pickup.location.coordinates;


            const dropout= await User.findById(userId);
            const[droplng,droplat]=dropout.location.coordinates

             const totalPrice = best.rate * item.qty;

             const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);




             const order=await sellerProduct.create({
                userId,
                sellerId:best.sellerId,
                item:best.item,
                
                rate:best.rate,
                status:'PLACED',
                productId:best._id,
                dropout: {address:dropout.location.address,type: "Point",coordinates: [droplng, droplat] },
                pickup:{address:pickup.location.address,type: "Point",coordinates:[lng,lat]},
                totalprice:totalPrice,
                orderId,
                weight:item.qty,
                category:best.category


             })

             totalorder.push(order)





         }

         res.status(200).json({
            success: true,
            orders: totalorder
            });





    }catch(err){
        console.log(err);
        res.status(500).json({ success: false, message: err.message });
    }
}

export const getprice=async(req,res)=>{
    try{
        const {product}=req.body;

        const month=new Date().getMonth() + 1;

        const response=await axios.post("http://127.0.0.1:8000/predict",{product,month});

        // send prediction back to frontend
        res.json({
        success: true,
        suggested_price: response.data.suggested_price   
        });


         
        
    }catch(err){
         console.log(err);
        res.status(500).json({ success: false, message: err.message });

    }
}