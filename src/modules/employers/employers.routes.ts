import { Router } from "express";
import { requireEmployerAccess, requireRole } from "../../shared/auth.middleware.js";
import * as c from "./employer.controller.js";
import { employeeRouter } from "../employees/emloyee.routes.js";
import { walletRouter } from "../wallet/wallet.routes.js";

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
scoped.use("/employees", employeeRouter);
employersRouter.use("/:employerId", scoped);
employersRouter.use("/:employerId/wallet", walletRouter);

/*Router({ mergeParams: true }) creates a router that can see the :employerId from its parent's URL. Without mergeParams, req.params.employerId would be undefined inside it, and your guard and controllers would fail.*/
/*scoped.use(requireEmployerAccess) runs the guard for every request entering this router. The check is: an op_admin may enter any employer, and an hr_admin only their own.*/
/*employersRouter.use("/:employerId", scoped) sends any URL starting with /employers/<id> into that router.*/