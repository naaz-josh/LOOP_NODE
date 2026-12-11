import { AppError } from "../../shared/errors.js";
import { dependentRepository } from "./dependent.repository.js";

type NewDependent = Parameters<typeof dependentRepository.insert>[2];
type ListFilters = Parameters<typeof dependentRepository.list>[2];
type DependentPatch = Parameters<typeof dependentRepository.update>[3];

export const dependentsService = {
  create: (employerId: string, employeeId: string, input: NewDependent) =>
    dependentRepository.insert(employerId, employeeId, input),

  async getById(employerId: string, employeeId: string, dependentId: string) {
    const row = await dependentRepository.findById(employerId, employeeId, dependentId);
    if (!row) throw AppError.notFound("Dependent");
    return row;
  },

  list: (employerId: string, employeeId: string, filters: ListFilters) =>
    dependentRepository.list(employerId, employeeId, filters),

  async update(employerId: string, employeeId: string, dependentId: string, patch: DependentPatch) {
    const row = await dependentRepository.update(employerId, employeeId, dependentId, patch);
    if (!row) throw AppError.notFound("Dependent");
    return row;
  },
};
