import type { Request, Response } from "express";
import { dependentsService } from "./dependent.service.js";
import { employerParamsSchema } from "../employees/employee.validation.js";
import {
  createDependentSchema,
  dependentIdParamSchema,
  employeeIdParamSchema,
  listDependentsQuerySchema,
  updateDependentSchema,
} from "./dependent.validation.js";

export async function createDependent(req: Request, res: Response) {
  const { employerId } = employerParamsSchema.parse(req.params);
  const { employeeId } = employeeIdParamSchema.parse(req.params);
  const { fullName, gender, relation, dateOfBirth } = createDependentSchema.parse(req.body);
  res.status(201).json(
    await dependentsService.create(employerId, employeeId, { fullName, gender, relation, dateOfBirth }),
  );
}

export async function listDependents(req: Request, res: Response) {
  const { employerId } = employerParamsSchema.parse(req.params);
  const { employeeId } = employeeIdParamSchema.parse(req.params);
  const query = listDependentsQuerySchema.parse(req.query);
  const { data, total } = await dependentsService.list(employerId, employeeId, query);
  res.json({ data, total, limit: query.limit, offset: query.offset });
}

export async function getDependent(req: Request, res: Response) {
  const { employerId } = employerParamsSchema.parse(req.params);
  const { employeeId } = employeeIdParamSchema.parse(req.params);
  const { dependentId } = dependentIdParamSchema.parse(req.params);
  res.json(await dependentsService.getById(employerId, employeeId, dependentId));
}

export async function updateDependent(req: Request, res: Response) {
  const { employerId } = employerParamsSchema.parse(req.params);
  const { employeeId } = employeeIdParamSchema.parse(req.params);
  const { dependentId } = dependentIdParamSchema.parse(req.params);
  const patch = updateDependentSchema.parse(req.body);
  res.json(await dependentsService.update(employerId, employeeId, dependentId, patch));
}
