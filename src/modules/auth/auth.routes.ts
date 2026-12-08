import { Router } from "express";
import * as c from "./auth.controller.js";

export const authRouter = Router();
authRouter.post("/otp/request", c.requestOtp);
authRouter.post("/otp/verify", c.verifyOtp);
