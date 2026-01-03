const { Router } = require("express");
const userRouter = Router();
const { z } = require("zod");
const bcrypt = require("bcrypt");
const { userModel, purchaseModel, adminModel } = require("../db");
const jwt = require("jsonwebtoken");
const { JWT_USER_PASSWORD } = require("../config");
const { userMiddleware } = require("../middleware/user");

userRouter.post("/signup", async (req, res) => {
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
    const user = await userModel.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
    });

    // Create JWT so signup also signs the user in
    const token = jwt.sign({ userId: user._id }, JWT_USER_PASSWORD, {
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
//-----------------------------------------------------------------------------------------------------------------//
userRouter.post("/signin", async (req, res) => {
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
    const user = await userModel.findOne({ email });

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
    const token = jwt.sign({ userId: user._id }, JWT_USER_PASSWORD, {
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

userRouter.get("/purchased", userMiddleware, async (req, res) => {
  const userId = req.userId;

  const purchases = await purchaseModel.find({
    userId,
  });
  res.json({
    purchases,
  });
});

module.exports = {
  userRouter: userRouter,
};
