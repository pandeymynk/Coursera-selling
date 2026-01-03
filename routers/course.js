const { Router } = require("express");
const { purchaseModel, courseModel } = require("../db");
const courseRouter = Router();
const { userMiddleware } = require("../middleware/user");

courseRouter.post("/purchaseItem", userMiddleware, async (req, res) => {
  const userId = req.userId;
  const courseId = req.body.courseId;

  if (!courseId)
    return res.status(400).json({ message: "courseId is required" });

  await purchaseModel.create({
    userId,
    courseId,
  });
  res.json({
    message: "You have successfully purchased the course",
  });
});

courseRouter.get("/getcourses", async (req, res) => {
  const courses = await courseModel.find({});
  res.json({
    courses,
  });
});
module.exports = {
  courseRouter: courseRouter,
};
