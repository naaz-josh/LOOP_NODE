import type { Request, Response } from "express";
import { employersService } from "./employers.service.js";
import {
    updateEmployerSchema,employerIdParamSchema,listEmployersQuerySchema,createEmployerSchema
} from "./employer.validation.js";

export async function createEmployer(req: Request, res: Response) {
  const input = createEmployerSchema.parse(req.body);
  res.status(201).json(await employersService.create(input));
}

export async function listEmployers(req: Request, res: Response) {
    const query = listEmployersQuerySchema.parse(req.query);
  const { data, total } = await employersService.list(query);
  res.json({ data, total, limit: query.limit, offset: query.offset });
}

export async function getEmployer(req: Request, res: Response) {
  const { employerId } = employerIdParamSchema.parse(req.params);
  res.json(await employersService.getById(employerId));
}

export async function updateEmployer(req: Request, res: Response) {
  const { employerId } = employerIdParamSchema.parse(req.params);
  const patch = updateEmployerSchema.parse(req.body);
  res.json(await employersService.update(employerId, patch));
}

export async function inActiveEmployer(req: Request, res: Response) {
  const { employerId } = employerIdParamSchema.parse(req.params);
  res.json(await employersService.inactive(employerId));
}

export async function activateEmployer(req: Request, res: Response) {
  const { employerId } = employerIdParamSchema.parse(req.params);
  res.json(await employersService.active(employerId));
}