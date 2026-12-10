import { z } from "zod";
import { paginationSchema } from "../../shared/pagination.js";

export const employeeIdParamSchema = z.object({
  employeeId: z.uuid(),
});

export const dependentIdParamSchema = z.object({
  dependentId: z.uuid(),
});

export const createDependentSchema = z.object({
  employeeId: z.uuid(),
  fullName: z.string().trim().min(2).max(120),
  gender: z.string().trim().min(1).max(30),
  relation: z.enum(["spouse", "child", "parent"]),
  dateOfBirth: z.iso.date().optional(),
});

export const updateDependentSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120).optional(),
    gender: z.string().trim().min(1).max(30).optional(),
    relation: z.enum(["spouse", "child", "parent"]).optional(),
    dateOfBirth: z.iso.date().nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one field",
  });

export const listDependentsQuerySchema = paginationSchema.extend({
  search: z.string().trim().min(1).max(100).optional(),
  relation: z.enum(["spouse", "child", "parent"]).optional(),
});