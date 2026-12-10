import { Router } from "express";
import * as c from "./employee.controller.js";

export const employeeRouter = Router({ mergeParams: true });

employeeRouter.post("/", c.createEmployee);
employeeRouter.get("/", c.listEmployees);
employeeRouter.get("/:employeeId", c.getEmployee);
employeeRouter.patch("/:employeeId", c.updateEmployee);
employeeRouter.post("/:employeeId/deactivate", c.deactivateEmployee);