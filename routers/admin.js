const { Router } = require("express");

const adminRouter = Router();
const { z } = require("zod");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { JWT_ADMIN_PASSWORD } = require("../config");
const { courseModel, adminModel } = require("../db");
const { adminMiddleware } = require("../middleware/admin");

adminRouter.post("/signup", async (req, res) => {
  // Zod validation schema
  const requiredBody = z.object({
    email: z.string().email(),
    firstName: z.string().min(2),
    lastName: z.string().min(2),
    password: z
      .string()
      .min(8)
      .regex(/[A-Z]/, "Must contain one uppercase letter")
      .regex(/[a-z]/, "Must contain one lowercase letter")
      .regex(/[^A-Za-z0-9]/, "Must contain one special character"),
  });

  //Validate request body Why safeParse?
  //❌ parse() → throws error (crashes app)
  //✅ safeParse() → returns result object

  const parsedData = requiredBody.safeParse(req.body);

  //Handle invalid input (EARLY RETURN) --STep 4
  if (!parsedData.success) {
    return res.status(400).json({
      message: "Invalid input",
      error: parsedData.error,
    });
  }

  //   Why return is CRITICAL

  // Without return, code continues and hits DB logic.

  // 🧠 Golden Rule:

  // Once you send a response → STOP execution

  const { email, password, firstName, lastName } = parsedData.data; //STEP 5: Extract validated data

  //   Why NOT req.body?

  // Because:

  // parsedData.data = 100% trusted

  // req.body = user-controlled garbage

  // 🧠 Rule:

  // After validation, always use parsed data

  //STEP 6: Hash password
  try {
    const hashedPassword = await bcrypt.hash(password, 5);
    //STEP 7: Save user in DB
    const admin = await adminModel.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
    });

    // Create JWT so signup also signs the admin in
    const token = jwt.sign({ userId: admin._id }, JWT_ADMIN_PASSWORD, {
      expiresIn: "1h",
    });

    // STEP 8: Send success response with token
    res.json({
      message: "You are signed up successfully",
      token,
    });
    //STEP 9: Handle duplicate user / errors
  } catch (e) {
    res.status(409).json({
      message: "User already exists",
    });
  }
});
adminRouter.post("/signin", async (req, res) => {
  // STEP 1: Input validation
  const signinSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
  });

  const parsedData = signinSchema.safeParse(req.body);

  if (!parsedData.success) {
    return res.status(400).json({
      message: "Invalid input format",
    });
  }

  const { email, password } = parsedData.data;

  // STEP 2–5 inside try block
  try {
    // STEP 2: Find user
    const user = await adminModel.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // STEP 3: Compare hashed password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // STEP 4: Create JWT
    const token = jwt.sign({ userId: user._id }, JWT_ADMIN_PASSWORD, {
      expiresIn: "1h",
    });

    // STEP 5: Send response
    res.json({
      message: "Signin successful",
      token,
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error",
    });
  }
});

adminRouter.post("/course", adminMiddleware, async (req, res) => {
  const adminId = req.userId;

  const { title, description, imageUrl, price } = req.body;
  const course = await courseModel.create({
    title: title,
    description: description,
    imageUrl: imageUrl,
    price: price,
    creatorId: adminId,
  });

  res.json({
    message: "Course Created",
    courseId: course._id,
  });
});

adminRouter.put("/updatecourse", adminMiddleware, async (req, res) => {
  const adminId = req.userId;

  const { courseId, title, description, imageUrl, price } = req.body;

  if (!courseId)
    return res.status(400).json({ message: "courseId is required" });

  const course = await courseModel.findOneAndUpdate(
    {
      _id: courseId,
      creatorId: adminId,
    },
    {
      title: title,
      description: description,
      imageUrl: imageUrl,
      price: price,
    },
    { new: true }
  );

  if (!course)
    return res
      .status(404)
      .json({ message: "Course not found or not owned by you" });

  res.json({
    message: "Course Updated",
    courseId: course._id,
  });
});
adminRouter.get("/bulkcourses", adminMiddleware, async (req, res) => {
  const adminId = req.userId;

  const courses = await courseModel.find({
    creatorId: adminId,
  });

  res.json({
    message: "courses fetched",
    courses,
  });
});

module.exports = {
  adminRouter: adminRouter,
};
