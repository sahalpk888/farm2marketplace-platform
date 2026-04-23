
import Seller from "../models/seller.js"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

export const register_seller=async(req,res)=>{

    try{
        
        const { name, username, email, password, phone,location } = req.body;

        if(!name || !email || !password || !username || !phone || !location){
            return res.json({success:false,message:" Missing Details"})
        }
        const existing_seller=await Seller.findOne({email})

        if(existing_seller){
            return res.json({success:false,message:"Seller Exist"})
        }
        const hashed_password=await bcrypt.hash(password,10)

        const seller=await Seller.create({name,email,password:hashed_password,username,phone, location: {address:location.address,type: "Point",coordinates: [location.lng, location.lat] }})

        const token_val_seller= jwt.sign({sellerid:seller._id},process.env.JWT_SECRET,{expiresIn:'7d'})

        res.cookie('token_seller',token_val_seller,{
            httpOnly:true,    //prevent acees cookie
            //secure:process.env.NODE_ENV==='production',    //use secure when production
            //sameSite:process.env.NODE_ENV==='production'?'none':'strict',   //CSRF protection
              secure: false,        // because you're using HTTP
                sameSite: "lax",
            maxAge: 7*24*60*60*1000,    //cookie expires 
        })

        return res.json({success:true,seller:{email:seller.email,name:seller.name}})

    }catch(err){
        console.log(err.message)
        res.json({success:false,message:err.message})

    }
}


// login user   api/user/login

export const seller_login=async(req,res)=>{
    try{
        const {email,password}=req.body
        if(!email || !password){
            return res.json({success:false,message:"EMail and Password required"})
        }

        const seller=await Seller.findOne({email})

        if(!seller){
             return res.json({success:false,message:"Invalid !!!!"})
        }

        const isMatch=await bcrypt.compare(password,seller.password)

        if(!isMatch){
            return res.json({success:false,message:"Invalid EMail or password"})

        }
        const token_val_seller= jwt.sign({sellerid:seller._id},process.env.JWT_SECRET,{expiresIn:'7d'})
         console.log('✅ Login successful for:', email)
        console.log('🍪 Setting cookie...')

        res.cookie('token_seller',token_val_seller,{
            httpOnly:true,    //prevent acees cookie
            //secure:process.env.NODE_ENV==='production',    //use secure when production
            //sameSite:process.env.NODE_ENV==='production'?'none':'strict',   //CSRF protection
              secure: false,        // because you're using HTTP
                sameSite: "lax",
            maxAge: 7*24*60*60*1000,    //cookie expires 
        })
           console.log('✅ Cookie set successfully')

        return res.json({success:true,seller:{email:seller.email,name:seller.name}})

    }catch(err){
        console.log(err)
        res.json({success:false,message:err.message})


    }
}



export const isSellerAuth=async(req,res)=>{
    try{
        console.log('🔍 req.sellerId:', req.sellerId)  // ADD THIS
       
    
        const SellerId =req.sellerId

        const seller=await Seller.findById(SellerId).select('-password')

         console.log('👤 seller found:', seller)  
         
        return res.json({success:true,seller})

    }catch(error){
        return res.json({success:false,message:error.message})
    }
}














