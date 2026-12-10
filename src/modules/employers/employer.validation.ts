import { z } from "zod";
import { paginationSchema } from "../../shared/pagination.js";

export const createEmployerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  currency: z.string().regex(/^[A-Z]{3}$/, "Use a 3-letter code like INR").default("INR"),
});

export const updateEmployerSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
}).refine((data) => Object.keys(data).length > 0, "Provide at least one field");

export const employerIdParamSchema = z.object({ employerId: z.uuid() });

export const listEmployersQuerySchema = paginationSchema.extend({
  search: z.string().trim().min(1).max(100).optional(),
  status: z.enum(["active", "inactive"]).optional(),
});
