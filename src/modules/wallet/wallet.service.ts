import { AppError } from "../../shared/errors.js";
import { employerRepository } from "../employers/employer.repository.js";
import { employeeRepository } from "../employees/employee.repository.js";
import { walletRepository } from "./wallet.repository.js";

type ApplyRequest = {
  type: "credit" | "debit";
  amountPaise: number;
  reason: "allocation" | "claim_payout" | "adjustment" | "reversal";
  note?: string;
  idempotencyKey: string;
  createdBy: string;
};

async function loadContext(employerId: string, employeeId: string) {
  const employer = await employerRepository.findById(employerId);
  if (!employer) throw AppError.notFound("Employer");
  const employee = await employeeRepository.findById(employerId, employeeId);
  if (!employee) throw AppError.notFound("Employee");
  return { employer, employee };
}

export const walletService = {
  async getWallet(employerId: string, employeeId: string) {
    const { employer } = await loadContext(employerId, employeeId);
    const wallet = await walletRepository.findByEmployee(employerId, employeeId);
    if (!wallet) return { employeeId, currency: employer.currency, balancePaise: 0 };
    return {
      employeeId,
      currency: wallet.currency,
      balancePaise: await walletRepository.balance(wallet.id),
    };
  },

  async listTransactions(employerId: string, employeeId: string, limit: number, offset: number) {
    await loadContext(employerId, employeeId);
    const wallet = await walletRepository.findByEmployee(employerId, employeeId);
    if (!wallet) return { data: [], total: 0 };
    return walletRepository.listTransactions(wallet.id, limit, offset);
  },

  async apply(employerId: string, employeeId: string, input: ApplyRequest) {
    const { employer, employee } = await loadContext(employerId, employeeId);
    if (employer.status === "suspended") throw AppError.conflict("Employer is suspended");
    if (employee.status !== "active") throw AppError.conflict("Employee is inactive");
    return walletRepository.applyTransaction({
      employerId,
      employeeId,
      currency: employer.currency,
      ...input,
    });
  },
};