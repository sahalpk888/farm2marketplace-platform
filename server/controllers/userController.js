import User from "../models/user.js"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

//register user:   /api/user/register

export const register_user=async(req,res)=>{

    try{
        
        const { name, username, email, password, phone,location } = req.body;

        if(!name || !email || !password || !username || !phone){
            return res.json({success:false,message:" Missing Details"})
        }
        const existing_user=await User.findOne({email})

        if(existing_user){
            return res.json({success:false,message:"User Exist"})
        }
        const hashed_password=await bcrypt.hash(password,10)

        const user=await User.create({name,email,password:hashed_password,username,phone, location: {address:location.address,type: "Point",coordinates: [location.lng, location.lat]}})

        const token_val= jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'})

        res.cookie('token',token_val,{
            httpOnly:true,    //prevent acees cookie
            //secure:process.env.NODE_ENV==='production',    //use secure when production
            //sameSite:process.env.NODE_ENV==='production'?'none':'strict',   //CSRF protection
              secure: false,        // because you're using HTTP
              sameSite: "lax",
            maxAge: 7*24*60*60*1000,    //cookie expires 
        })

        return res.json({success:true,user:{email:user.email,name:user.name}})

    }catch(err){
        console.log(err.message)
        res.json({success:false,message:err.message})

    }
}


// login user   api/user/login

export const user_login=async(req,res)=>{
    try{
        const {email,password}=req.body
        if(!email || !password){
            return res.json({success:false,message:"EMail and Password required"})
        }

        const user=await User.findOne({email})

        if(!user){
             return res.json({success:false,message:"Invalid !!!!"})
        }

        const isMatch=await bcrypt.compare(password,user.password)

        if(!isMatch){
            return res.json({success:false,message:"Invalid EMail or password"})

        }
        const token_val= jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'})
         console.log('✅ Login successful for:', email)
        console.log('🍪 Setting cookie...')

        res.cookie('token',token_val,{
            httpOnly:true,    //prevent acees cookie
         /*    secure:process.env.NODE_ENV==='production',    //use secure when production
            sameSite:process.env.NODE_ENV==='production'?'none':'strict',   //CSRF protection */
              secure: false,        // because you're using HTTP
              sameSite: "lax",
            maxAge: 7*24*60*60*1000,    //cookie expires 
        })
           console.log('✅ Cookie set successfully')

        return res.json({success:true,user:{email:user.email,name:user.name}})

    }catch(err){
        console.log(err)
        res.json({success:false,message:err.message})


    }
}


export const isAuth=async(req,res)=>{
    try{
        console.log('🔍 req.userId:', req.userId)  // ADD THIS
        console.log('🔍 req.userId:', req.userId)  // ADD THIS
        console.log('🔍 Type of req.userId:', typeof req.userId)  // ADD THIS
        const userId =req.userId
        const user=await User.findById(userId).select('-password')
         console.log('👤 User found:', user)  
        return res.json({success:true,user})

    }catch(error){
        return res.json({success:false,message:error.message})
    }
}

export const user_logout = async(req, res) => {
    try {
        // Clear the token cookie
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict'
        })
        
        return res.json({success: true, message: "Logged out successfully"})
    } catch(error) {
        return res.json({success: false, message: error.message})
    }
}