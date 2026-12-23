import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { unlink } from "node:fs/promises";
import { Writable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { Request, Response } from "express";
import multer from "multer";
import { db } from "../../shared/db.js";
import { isUniqueViolation } from "../../shared/db-errors.js";
import { AppError } from "../../shared/errors.js";
import { users } from "../auth/users.schema.js";
import { UPLOAD_DIR } from "../uploads/upload.middleware.js";
import { employerParamsSchema } from "./employee.validation.js";
import { employees } from "./employees.schema.js";
import { LineTransform, RowTransform, type EmployeeCsvRow } from "./employee-csv.parse.js";

const BATCH_SIZE = 500;

async function insertBatch(employerId: string, batch: EmployeeCsvRow[]) {
  try {
    await db.transaction(async (tx) => {
      const createdUsers = await tx
        .insert(users)
        .values(batch.map((row) => ({ phone: row.phone, role: "employee", employerId })))
        .returning();

      await tx.insert(employees).values(
        batch.map((row, i) => ({
          employerId,
          userId: createdUsers[i].id,
          fullName: row.fullName,
          email: row.email,
          phone: row.phone,
          dateOfJoining: row.dateOfJoining,
        })),
      );
    });
  } catch (err) {
    if (isUniqueViolation(err)) throw AppError.conflict("Email or phone already registered");
    throw err;
  }
}

class BatchInsert extends Writable {
  imported = 0;
  private batch: EmployeeCsvRow[] = [];

  constructor(private readonly employerId: string) {
    super({ objectMode: true });
  }

  override _write(row: EmployeeCsvRow, _encoding: BufferEncoding, callback: (error?: Error | null) => void) {
    this.batch.push(row);
    if (this.batch.length < BATCH_SIZE) {
      callback();
      return;
    }
    this.flushBatch().then(() => callback(), callback);
  }

  override _final(callback: (error?: Error | null) => void) {
    this.flushBatch().then(() => callback(), callback);
  }

  private async flushBatch() {
    if (this.batch.length === 0) return;
    const current = this.batch;
    this.batch = [];
    await insertBatch(this.employerId, current);
    this.imported += current.length;
  }
}

export async function importEmployeesFromCsv(employerId: string, filePath: string) {
  const writer = new BatchInsert(employerId);
  try {
    await pipeline(createReadStream(filePath), new LineTransform(), new RowTransform(), writer);
    return writer.imported;
  } finally {
    await unlink(filePath);
  }
}

export const csvUpload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, _file, cb) => cb(null, randomUUID() + ".csv"),
  }),
});

export async function importEmployees(req: Request, res: Response) {
  const { employerId } = employerParamsSchema.parse(req.params);
  if (!req.file) throw AppError.badRequest("Attach one CSV file in the file field");
  const imported = await importEmployeesFromCsv(employerId, req.file.path);
  res.status(201).json({ imported });
}
