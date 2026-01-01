const { Router } = require("express");
const { use } = require("react");
const userRouter = Router();

userRouter.post("/signup",(req,res) =>{
    res.json({
        message:"Signup EndPoint"
    })
})

userRouter.post('/signin',(req,res) =>{
    res.json({
        message:"Signin Done"
    })
})

userRouter.get('/purchased',(req,res)=>{
    res.json({
        message:"Purchased course is"
    })
})

module.exports = {
    userRouter : userRouter
}