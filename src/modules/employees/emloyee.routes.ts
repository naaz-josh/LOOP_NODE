import { Router } from "express";
import * as c from "./employee.controller.js";
import { dependentRouter } from "../dependents/dependent.routes.js";

export const employeeRouter = Router({ mergeParams: true });

employeeRouter.post("/", c.createEmployee);
employeeRouter.get("/", c.listEmployees);
employeeRouter.use("/:employeeId/dependents", dependentRouter);
employeeRouter.get("/:employeeId", c.getEmployee);
employeeRouter.patch("/:employeeId", c.updateEmployee);
employeeRouter.post("/:employeeId/deactivate", c.deactivateEmployee);
employeeRouter.post("/:employeeId/activate", c.activateEmployee);