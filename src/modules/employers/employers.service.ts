import { AppError } from "../../shared/errors.js";
import { employerRepository } from "./employer.repository.js";

async function setStatus(id: string, status: "active" | "inactive") {
  const row = await employerRepository.update(id, { status: status as "active" | "inactive" });
  if (!row) throw AppError.notFound("Employer");
  return row;
}

export const employersService = {
  create: (input: { name: string; currency: string }) => employerRepository.insert(input),

  async getById(id: string) {
    const row = await employerRepository.findById(id);
    if (!row) throw AppError.notFound("Employer");
    return row;
  },

  list: (filters: Parameters<typeof employerRepository.list>[0]) => employerRepository.list(filters),

  async update(id: string, patch: { name?: string }) {
    const row = await employerRepository.update(id, patch);
    if (!row) throw AppError.notFound("Employer");
    return row;
  },

  inactive: (id: string) => setStatus(id, "inactive"),
  active: (id: string) => setStatus(id, "active"),
};