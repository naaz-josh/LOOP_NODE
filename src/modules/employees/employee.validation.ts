import { z } from "zod";
import { paginationSchema } from "../../shared/pagination.js";
import { phone } from "../auth/users.validation.js";

export const employerParamsSchema = z.object({ employerId: z.uuid() });
export const employeeParamsSchema = z.object({ employerId: z.uuid(), employeeId: z.uuid() });

export const createEmployeeSchema = z.object({
  employeeCode: z.string().trim().min(1).max(50),
  fullName: z.string().trim().min(2).max(120),
  phone,
  email: z.email(),
  dateOfJoining: z.iso.date(),
});

export const updateEmployeeSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120).optional(),
    email: z.email().optional(),
    dateOfJoining: z.iso.date().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, "Provide at least one field");

export const listEmployeesQuerySchema = paginationSchema.extend({
  search: z.string().trim().min(1).max(100).optional(),
  status: z.enum(["active", "inactive"]).optional(),
});