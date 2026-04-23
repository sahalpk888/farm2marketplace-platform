import axios from "axios";
import { useEffect } from "react";
import { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import socket from "./../pages/User/Socket"


export const AppContext=createContext();


export const AppContextProvider=({children})=>{

    const navigate=useNavigate();
    const [driver,setdriver]=useState(null);
    const[company,setcompany]=useState(false);
    const [ocrData, setOcrData] = useState(null);
    const[orderdetails,setorderdetails]=useState(null)   ///for user_track to shows the order details
    //const[userlogin,setuserlogin]=useState(null)
    const[orderId,setOrderId]=useState(null)
    const[userDetails,setUserdetails]=useState(null)
    const[sellerDetails,setSellerdetails]=useState(JSON.parse(localStorage.getItem("seller")) || null)
    const [authChecked, setAuthChecked] = useState(false)

    const[items,setItems]=useState([])
    

     const [deliveries, setdeliveries] = useState([
        { item: "Mango", pickup: "Villupuram", destination: "Pondicherry", price: "7200rs", status: "Accept" },
        { item: "Apple", pickup: "Villupuram", destination: "Pondicherry", price: "2200rs", status: "Accept" },
       
    ]);

     const logout = async () => {
            try {
                const res = await axios.post(
                    `${import.meta.env.VITE_API_URL}/api/user/logoutuser`,
                    {},
                    { withCredentials: true }
                )
                
                if (res.data.success) {
                    // Clear user from context
                    setUserdetails(null)
                    
                    // Redirect to login page
                    navigate('/userlogin')
                    
                    alert('Logged out successfully!')
                }
            } catch (err) {
                console.error('Logout failed:', err)
                alert('Logout failed')
            }
        }

        // Register user online
          useEffect(() => {
                if (!userDetails?._id) return;
            
                const userId = userDetails._id;
            
                const registerUser = () => {

                socket.emit("UserOnline", { userId });

                console.log("✅ UserOnline emitted for:", userId);

                };

            
                if (socket.connected) registerUser();
                socket.on("connect", registerUser);
            
                return () => {
                socket.off("connect", registerUser);
                };
          }, [userDetails?._id]);

      

            useEffect(() => {
            if (sellerDetails?._id) {
                socket.emit("SellerOnline", {
                sellerId: sellerDetails._id
                });
            }
            }, [sellerDetails]);



        useEffect(()=>{

            const checkSellerAuth = async () => {
                    try {
                        const res = await axios.get(
                        `${import.meta.env.VITE_API_URL}/api/seller/sellerauth`,
                        { withCredentials: true }
                        )

                        if (res.data.success) {
                        setSellerdetails(res.data.seller);
                        localStorage.setItem("seller", JSON.stringify(res.data.seller));
                    
                        
                        
                        }else {
                        setSellerdetails(null);
                        localStorage.removeItem("seller"); // 🔥 important
                    }
                    } catch (err) {
                        
                        
                    }
            } 


            const checkAuth = async () => {
                    try {
                            const res = await axios.get(
                            `${import.meta.env.VITE_API_URL}/api/user/userauth`,
                            { withCredentials: true }
                            )

                            if (res.data.success) {
                            setUserdetails(res.data.user)
                            }
                        } catch (err) {
                            // no active session
                        } finally {
                            setAuthChecked(true)
                        }
                        }




            checkSellerAuth()
            checkAuth();



        },[])

     

    /* 
 

     ******************* later when fetching from user page for details like [ "1" ,mango ,vpm, pdy, 1200rs, Accept ]  (POST METHOD)..use this then only it will update ..   ******************

    // ✅ fetch deliveries from backend on first load
    useEffect(() => {
        const fetchDeliveries = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/deliveries");
            const data = await res.json();
            setDeliveries(data);   // update context state
        } catch (err) {
            console.error("Error fetching deliveries:", err);
        }
        };

        fetchDeliveries();
  }, []); // empty deps → runs only once on mount

 

    
    */

    const value={
        navigate,
        driver,
        setdriver,
        company,
        setcompany,
        deliveries,
        setdeliveries,
        ocrData,
        setOcrData,
        orderdetails,
        setorderdetails,
       // userlogin,
        //setuserlogin,
        logout,
        orderId,
        setOrderId,
        userDetails,
        setUserdetails,
        items,
        setItems,
        sellerDetails,
        setSellerdetails,
        authChecked,
        setAuthChecked
    }

    
    return <AppContext.Provider value={value}>
        {children}
    </AppContext.Provider>

}

export const useAppContext=()=>{
    return useContext(AppContext)
}