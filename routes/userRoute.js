import express from 'express';
import { getCurrentUser, loginUser, registerUser, updatePassword, updateProfile } from '../controllers/userController.js';
import authMiddleware from '../middleware/auth.js';


const userRouter = express.Router();

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);

// protected route (user must be login and need of middleware here)

userRouter.get("/me", authMiddleware, getCurrentUser);
userRouter.get("/profile", authMiddleware, updateProfile);
userRouter.get("/password", authMiddleware, updatePassword);

export default userRouter;
