import type { Request, Response } from "express";
import { employeesService } from "./employee.service.js";
import {
  createEmployeeSchema,
  employeeParamsSchema,
  employerParamsSchema,
  listEmployeesQuerySchema,
  updateEmployeeSchema,
} from "./employee.validation.js";

export async function createEmployee(req: Request, res: Response) {
  const { employerId } = employerParamsSchema.parse(req.params);
  const input = createEmployeeSchema.parse(req.body);
  res.status(201).json(await employeesService.create(employerId, input));
}

export async function listEmployees(req: Request, res: Response) {
  const { employerId } = employerParamsSchema.parse(req.params);
  const query = listEmployeesQuerySchema.parse(req.query);
  const { data, total } = await employeesService.list(employerId, query);
  res.json({ data, total, limit: query.limit, offset: query.offset });
}

export async function getEmployee(req: Request, res: Response) {
  const { employerId, employeeId } = employeeParamsSchema.parse(req.params);
  res.json(await employeesService.getById(employerId, employeeId));
}

export async function updateEmployee(req: Request, res: Response) {
  const { employerId, employeeId } = employeeParamsSchema.parse(req.params);
  const patch = updateEmployeeSchema.parse(req.body);
  res.json(await employeesService.update(employerId, employeeId, patch));
}

export async function deactivateEmployee(req: Request, res: Response) {
  const { employerId, employeeId } = employeeParamsSchema.parse(req.params);
  res.json(await employeesService.deactivate(employerId, employeeId));
}

export async function activateEmployee(req: Request, res: Response) {
  const { employerId, employeeId } = employeeParamsSchema.parse(req.params);
  res.json(await employeesService.activate(employerId, employeeId));
}
