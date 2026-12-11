import { AppError } from "../../shared/errors.js";
import { employeeRepository } from "./employee.repository.js";

type NewEmployee = Parameters<typeof employeeRepository.insertWithLogin>[1];
type ListFilters = Parameters<typeof employeeRepository.list>[1];
type EmployeePatch = Parameters<typeof employeeRepository.update>[2];

export const employeesService = {
  create: (employerId: string, input: NewEmployee) =>
    employeeRepository.insertWithLogin(employerId, input),

  async getById(employerId: string, employeeId: string) {
    const row = await employeeRepository.findById(employerId, employeeId);
    if (!row) throw AppError.notFound("Employee");
    return row;
  },

  list: (employerId: string, filters: ListFilters) => employeeRepository.list(employerId, filters),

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
