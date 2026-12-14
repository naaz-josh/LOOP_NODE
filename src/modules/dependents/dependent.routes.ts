import { Router } from "express";
import * as c from "./dependent.controller.js";

export const dependentRouter = Router({ mergeParams: true });

dependentRouter.post("/", c.createDependent);
dependentRouter.get("/", c.listDependents);
dependentRouter.get("/:dependentId", c.getDependent);
dependentRouter.patch("/:dependentId", c.updateDependent);
