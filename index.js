const express = require("express");
const mongoose = require("mongoose");
const jsonwebtoken = require("jsonwebtoken");
const app = express();
require("dotenv").config();
const { userRouter } = require("./routers/user");
const { adminRouter } = require("./routers/admin");
const { courseRouter } = require("./routers/course");

//console.log(process.env.MONGO_URL);

// 🔹 Middleware
app.use(express.json());

app.use("/api/v1/user", userRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/course", courseRouter);

async function main() {
  await mongoose.connect(process.env.MONGO_URL);
  app.listen(3000, (req, res) => {
    console.log("Connect Successfully");
  });
}
main();
