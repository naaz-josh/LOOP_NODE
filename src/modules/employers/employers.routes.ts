import { Router } from "express";
import { requireEmployerAccess, requireRole } from "../../shared/auth.middleware.js";
import * as c from "./employer.controller.js";

export const employersRouter = Router();

employersRouter.post("/", requireRole("op_admin"), c.createEmployer);
employersRouter.get("/", requireRole("op_admin"), c.listEmployers);

//A router for one employer
//Doubt over here revise it 
const scoped = Router({ mergeParams: true });
scoped.use(requireEmployerAccess);
scoped.get("/", c.getEmployer);
scoped.patch("/", requireRole("op_admin"), c.updateEmployer);
scoped.post("/suspend", requireRole("op_admin"), c.inActiveEmployer);
scoped.post("/activate", requireRole("op_admin"), c.activateEmployer);
employersRouter.use("/:employerId", scoped);