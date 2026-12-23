import { Router } from "express";
import * as c from "./employee.controller.js";
import { csvUpload, importEmployees } from "./employee-csv.import.js";
import { dependentRouter } from "../dependents/dependent.routes.js";

export const employeeRouter = Router({ mergeParams: true });

employeeRouter.post("/", c.createEmployee);
employeeRouter.get("/", c.listEmployees);
employeeRouter.post("/import", csvUpload.single("file"), importEmployees);
employeeRouter.use("/:employeeId/dependents", dependentRouter);
employeeRouter.get("/:employeeId", c.getEmployee);
employeeRouter.patch("/:employeeId", c.updateEmployee);
employeeRouter.post("/:employeeId/deactivate", c.deactivateEmployee);
employeeRouter.post("/:employeeId/activate", c.activateEmployee);