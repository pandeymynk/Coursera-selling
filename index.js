const express = require('express')
const mongoose = require('mongoose')
const jsonwebtoken = require('jsonwebtoken')
const app = express();

const {userRouter} = require('./routers/user');
const {adminRouter} = require('./routers/admin');
const {courseRouter} = require('./routers/course');

app.use('/api/v1/user',userRouter)
app.use('/api/v2/admin',adminRouter);
app.use('/api/v3/course',courseRouter);


function main(){
    app.listen(3000,(req,res)=>{
        console.log("Connect Sucessfully");
    })
}
main();