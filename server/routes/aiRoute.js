import express from 'express'
import { aiOrder, getprice } from '../controllers/aiController.js'
import authuser from '../middlewares/authuser.js'


const aiRouter=express.Router()


aiRouter.post('/aiorder',authuser,aiOrder)
aiRouter.post('/getprice',getprice)



export default aiRouter
