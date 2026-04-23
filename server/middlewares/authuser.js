import jwt from 'jsonwebtoken'

const authuser=async(req,res,next)=>{
    console.log("Cookies:", req.cookies);
    const{token}=req.cookies;

    if(!token){
        return res.json({success:false,message:'not allowed'})
    }

    try{
        const tokendecode=jwt.verify(token,process.env.JWT_SECRET)
        console.log('🔓 Token decoded:', tokendecode)  // ADD THIS
        if(tokendecode.id){
            req.userId =tokendecode.id;
            console.log('✅ req.userId set to:', req.userId)  // ADD THIS

        }else{
            return res.json({success:false,message:'not allowed'})
        }
        next();
    }
    catch(error){
        return res.json({success:false,message:error.message})
    }
}

export default authuser;