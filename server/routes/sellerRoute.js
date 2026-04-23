import express from 'express'
import { isSellerAuth, register_seller, seller_login } from '../controllers/seller.js'
import authseller from '../middlewares/authseller.js'
import { item_display, seller_accept, seller_add, seller_cancel, seller_final, seller_product, seller_track, seller_tracked, user_history } from '../controllers/seller_order.js'
import { upload } from '../configs/multer.js'
import authuser from '../middlewares/authuser.js'




const sellerRouter=express.Router()

sellerRouter.post('/registerseller',register_seller)
sellerRouter.post('/loginseller',seller_login)
sellerRouter.get('/sellerauth',authseller,isSellerAuth)
sellerRouter.post('/selleradd',upload.single("image"),authseller,seller_add)
sellerRouter.get('/sellertrack',authseller,seller_track)
sellerRouter.delete('/sellertracked/:id',authseller,seller_tracked)
sellerRouter.get('/itemdisplay/:item',item_display)  //front frontend taking item..

sellerRouter.post('/orderplace',authuser,seller_product)

sellerRouter.get('/sellerfinal',authseller,seller_final)
sellerRouter.get('/userhistory',authuser,user_history)
sellerRouter.put('/selleraccept/:id',seller_accept)
sellerRouter.put('/sellercancel/:id',seller_cancel)




export default sellerRouter
