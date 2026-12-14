import { Router } from "express";
import { requireRole } from "../../shared/auth.middleware.js";
import * as c from "./wallet.controller.js";

export const walletRouter = Router({ mergeParams: true });

walletRouter.get("/", c.getWallet);
walletRouter.get("/transactions", c.listTransactions);
walletRouter.post("/credit", c.credit);
walletRouter.post("/debit", requireRole("op_admin"), c.debit);