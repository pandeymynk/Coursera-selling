const { Router } = require("express");

const adminRouter = Router();

adminRouter.post("/signup", (req, res) => {
  res.json({
    message: "Admin Is signed Up",
  });
});
adminRouter.post("/signin", (req, res) => {
  res.json({
    message: "Admin is Sign IN",
  });
});

adminRouter.post("/course",(req,res)=>{
    res.json({
        message:"Add the course First"
    })
})

adminRouter.put('/course',(req,res)=>[
    res.json({
        message:"Updated course is here"
    })
])
adminRouter.get('/bulkcourses',(req,res)=>{
    res.json({
        message:"all course is here"
    })
})

module.exports = {
    adminRouter :adminRouter
}
