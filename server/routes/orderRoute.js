import express from 'express'
import { cancel_order, complete_order, display_history_order, display_order, insert_order } from '../controllers/userOrder.js';
import authuser from '../middlewares/authuser.js';


const orderRouter=express.Router()

orderRouter.post("/order",authuser,insert_order );
orderRouter.get("/order/:userId", display_order);
orderRouter.get("/orderhistory/:userId", display_history_order);
orderRouter.patch("/order/:orderId", cancel_order);
orderRouter.patch("/ordercomplete/:orderId", complete_order);


export default orderRouter;