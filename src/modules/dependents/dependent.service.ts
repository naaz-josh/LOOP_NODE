import { AppError } from "../../shared/errors.js";
import { buildPagination, toOffset } from "../../shared/pagination.js";
import { dependentRepository } from "./dependent.repository.js";

type NewDependent = Parameters<typeof dependentRepository.insert>[2];
type ListFilters = {
  page: number;
  limit: number;
  search?: string;
  relation?: "spouse" | "child" | "parent";
};
type DependentPatch = Parameters<typeof dependentRepository.update>[3];

export const dependentsService = {
  create: (employerId: string, employeeId: string, input: NewDependent) =>
    dependentRepository.insert(employerId, employeeId, input),

  async getById(employerId: string, employeeId: string, dependentId: string) {
    const row = await dependentRepository.findById(employerId, employeeId, dependentId);
    if (!row) throw AppError.notFound("Dependent");
    return row;
  },

  async list(employerId: string, employeeId: string, filters: ListFilters) {
    const { page, limit, ...rest } = filters;
    const offset = toOffset(page, limit);
    const { data, total } = await dependentRepository.list(
      employerId,
      employeeId,
      { ...rest, limit, offset },
    );
    return { data, pagination: buildPagination(page, limit, total) };
  },

  async update(employerId: string, employeeId: string, dependentId: string, patch: DependentPatch) {
    const row = await dependentRepository.update(employerId, employeeId, dependentId, patch);
    if (!row) throw AppError.notFound("Dependent");
    return row;
  },
};
