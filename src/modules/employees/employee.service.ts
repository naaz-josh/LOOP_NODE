import { AppError } from "../../shared/errors.js";
import { buildPagination, toOffset } from "../../shared/pagination.js";
import { employeeRepository } from "./employee.repository.js";

type NewEmployee = Parameters<typeof employeeRepository.insertWithLogin>[1];
type ListFilters = {
  page: number;
  limit: number;
  search?: string;
  status?: "active" | "inactive";
};
type EmployeePatch = Parameters<typeof employeeRepository.update>[2];

export const employeesService = {
  create: (employerId: string, input: NewEmployee) =>
    employeeRepository.insertWithLogin(employerId, input),

  async getById(employerId: string, employeeId: string) {
    const row = await employeeRepository.findById(employerId, employeeId);
    if (!row) throw AppError.notFound("Employee");
    return row;
  },

  async list(employerId: string, filters: ListFilters) {
    const { page, limit, ...rest } = filters;
    const offset = toOffset(page, limit);
    const { data, total } = await employeeRepository.list(employerId, { ...rest, limit, offset });
    return { data, pagination: buildPagination(page, limit, total) };
  },

  async update(employerId: string, employeeId: string, patch: EmployeePatch) {
    const row = await employeeRepository.update(employerId, employeeId, patch);
    if (!row) throw AppError.notFound("Employee");
    return row;
  },

  async deactivate(employerId: string, employeeId: string) {
    const row = await employeeRepository.deactivate(employerId, employeeId);
    if (!row) throw AppError.notFound("Employee");
    return row;
  },

  async activate(employerId: string, employeeId: string) {
    const row = await employeeRepository.activate(employerId, employeeId);
    if (!row) throw AppError.notFound("Employee");
    return row;
  },
};
