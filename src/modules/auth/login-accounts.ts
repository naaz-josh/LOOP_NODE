import type { DbExecutor } from "../../shared/db.js";
import { userRepository } from "./users.repository.js";

export function createEmployeeLogin(
  input: { phone: string; employerId: string },
  executor: DbExecutor,
) {
  return userRepository.insert(
    { phone: input.phone, role: "employee", employerId: input.employerId },
    executor,
  );
}
