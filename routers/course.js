const { Router } = require('express')
const courseRouter = Router();

courseRouter.post("/purchaseItem",(req,res)=>{
    res.json({
        message:"Purchase the course form here"
    })
})

courseRouter.get('/getcourses',(req,res)=>{
    res.json({
        message:"All the Purchased course"
    })
})
module.exports ={
    courseRouter : courseRouter
}