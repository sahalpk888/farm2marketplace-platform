import jwt from 'jsonwebtoken'

const authseller=async(req,res,next)=>{
    console.log("Cookies:", req.cookies);
    const{token_seller}=req.cookies;

    if(!token_seller){
        return res.json({success:false,message:'not allowed'})
    }

    try{
        const tokendecode=jwt.verify(token_seller,process.env.JWT_SECRET)
        console.log('🔓 Token decoded:', tokendecode)  // ADD THIS
        if(tokendecode.sellerid){
            req.sellerId =tokendecode.sellerid;
            console.log('✅ req.userId set to:', req.sellerId)  // ADD THIS

        }else{
            return res.json({success:false,message:'not allowed'})
        }
        next();
    }
    catch(error){
        return res.json({success:false,message:error.message})
    }
}

export default authseller;