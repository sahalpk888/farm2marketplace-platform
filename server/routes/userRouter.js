import express from 'express'
import { isAuth, register_user, user_login, user_logout } from '../controllers/userController.js'
import authuser from '../middlewares/authuser.js'


const userRouter=express.Router()

userRouter.post('/registeruser',register_user)
userRouter.post('/loginuser',user_login)
userRouter.post('/logoutuser',user_logout)
userRouter.get('/userauth',authuser,isAuth)


export default userRouter
