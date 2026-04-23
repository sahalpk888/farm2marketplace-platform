
import Seller from "../models/seller.js"

import sellerOrder from '../models/seller_order.js'
import User from "../models/user.js"

import sellerProduct from "../models/seller_product.js"

import { v2 as cloudinary } from "cloudinary"





export const seller_add=async(req,res)=>{

    try{
            const sellerId=req.sellerId

            const {category,item,qty,rate}=req.body;

             // ✅ Validate fields
                if (!item || !category || !rate || !qty) {
                return res.json({ success: false, message: "Missing fields" });
                }

                // ✅ Check image
                if (!req.file) {
                return res.json({ success: false, message: "Image is required" });
                }

                const imageResult=await cloudinary.uploader.upload(
                    req.file.path,
                    {folder:"seller"}
                )   


            const seller = await Seller.findById(sellerId);



            if (!seller) {
            return res.status(404).json({ success: false, error: 'seller not found' });
            }

            const order=await sellerOrder.create({photo:imageResult.secure_url,sellerId,category,item,qty,rate});


            return res.json({success:true,message:"sucessfully added item"})

    }catch(err){
        console.log(err);
         res.json({success:false,message:err.message})
    }




}



export const seller_track=async(req,res)=>{
    try{

         const sellerId=req.sellerId

         const item=await sellerOrder.find({sellerId})

         res.status(200).json(item || null);



    }catch(err){
        res.status(500).json({ message: "Server error" });

    }
}



export const seller_tracked=async(req,res)=>{
    try{

        const {id}=req.params;


         const sellerId=req.sellerId

         const item=await sellerOrder.findByIdAndDelete(id);
        
          

         res.status(200).json({success:true,message:"Deleted successfully"});



    }catch(err){
        res.status(500).json({ message: "Server error" });

    }
}


export const item_display=async(req,res)=>{
    try{
         const {  item } = req.params;

         const seller=await sellerOrder.find({
            item:item
         }).populate({
            path:"sellerId",
            select:"name location phone"
         })

         res.status(200).json(seller || null);


          

    }catch(err){
        res.status(500).json({ message: "Server error in item_display" });

    }
}


export const seller_product=async(req,res)=>{

    try{
         const userId=req.userId;



            const {category,item,weight,dropout,productid}=req.body;

            

            
            const user = await User.findById(userId);


            

            const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);

            if( !user){

                return res.status(404).json({ success: false, error: ' user not found' });

            }

            const product=await sellerOrder.findById(productid);


            //used for seller pickup adress,lat,lng
            const max=await Seller.findById(product.sellerId);
            const [lng, lat] = max.location.coordinates;

            //for user dropout lat,lng
            const[droplng,droplat]=user.location.coordinates




            const totalPrice = product.rate * weight;

            

            const order= await sellerProduct.create({userId,orderId,category,totalprice:totalPrice,sellerId:product.sellerId,item,weight,productId:productid,dropout: {address:dropout.address,type: "Point",coordinates: [droplng, droplat] },pickup:{address:max.location.address,type: "Point",coordinates:[lng,lat]}})

            return res.json({success:true,message:"sucessfully placed for order"});


    }catch(err){
        console.log(err)
        res.status(500).json({ message: "Server error in item_display" });
    }

    



}

export const seller_final=async(req,res)=>{

    try{

         const sellerId=req.sellerId

         

         

         const sahal=await sellerProduct.find({sellerId}) .sort({ createdAt: -1 });;

          res.status(200).json(sahal || null);








    }catch(err){
        console.log(err)
    }


}

export const user_history=async(req,res)=>{


    try{

         const userId=req.userId;
         
         const histories=await sellerProduct.find({userId}).populate({
             path:"sellerId",
            select:"name"
         });
          res.status(200).json(histories || null);



    }catch(err){
        console.log("error in user_history",err)


    }
}


export const seller_accept=async(req,res)=>{

    try{

        const {id}=req.params;

        const seller_product= await sellerProduct.findById(id);

        

        const shalu=await sellerOrder.findById(seller_product.productId)


     


            // ✅ 1. Check stock FIRST
            if (shalu.qty < seller_product.weight) {
                return res.status(400).json({
                    success: false,
                    message: "Not enough stock"
                });
            }

            // ✅ 2. Reduce stock
            shalu.qty -= seller_product.weight;
            await shalu.save();


          



         


            // ✅ 5. Update status
            seller_product.status = "ACCEPTED";



            // ✅ 6. Save once  ✅✅✅✅✅✅
            await seller_product.save();




        return res.status(200).json({success:true,message:"Updated Successfully",value:seller_product})






    }catch(err){
        console.log(err);
        return res.status(500).json({ message: "Server error" });
    }
}

export const seller_cancel = async (req, res) => {
  try {
    const { id } = req.params;

    await sellerProduct.findByIdAndUpdate(id, {
      status: "CANCELLED"
    });

    return res.json({ success: true });

  } catch (err) {
    console.log(err);
  }
};

