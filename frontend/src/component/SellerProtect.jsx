import React from 'react'
import { useAppContext } from '../context/AppContext'
import { Navigate } from 'react-router-dom';

const SellerProtect = ({children}) => {

    const { sellerDetails,navigate } = useAppContext()



  


    if(!sellerDetails){
       return <Navigate to="/sellerlogin" replace />;
    }
    return children
}

export default SellerProtect