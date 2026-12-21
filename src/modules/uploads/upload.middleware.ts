import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { AppError } from "../../shared/errors.js";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
mkdirSync(UPLOAD_DIR, { recursive: true });

const allowed = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    const extension = allowed[file.mimetype as keyof typeof allowed] ?? "";
    cb(null, randomUUID() + extension);
  },
});

function fileFilter(req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) {
  if (file.mimetype in allowed) {
    cb(null, true);
  } else {
    cb(AppError.badRequest("Only JPEG, PNG, WEBP, and PDF files are allowed"));
  }
}

export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
});

export function uploadErrorHandler(err: unknown, req: Request, res: Response, next: NextFunction) {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    next(new AppError(413, "file_too_large", "Each file must be 2 MB or smaller"));
    return;
  }
  if (err instanceof multer.MulterError) {
    next(AppError.badRequest(err.message));
    return;
  }
  next(err);
}

function describe(file: Express.Multer.File) {
  return {
    field: file.fieldname,
    originalName: file.originalname,
    storedName: file.filename,
    mimeType: file.mimetype,
    size: file.size,
  };
}

export function uploadSingle(req: Request, res: Response) {
  if (!req.file) throw AppError.badRequest("Attach one file in the file field");
  res.status(201).json({ file: describe(req.file), label: req.body.label ?? null });
}

export function uploadArray(req: Request, res: Response) {
  const files = req.files;
  if (!Array.isArray(files) || files.length === 0) {
    throw AppError.badRequest("Attach one to five files in the files field");
  }
  res.status(201).json({ files: files.map(describe) });
}

export function uploadFields(req: Request, res: Response) {
  const files = req.files;
  if (!files || Array.isArray(files)) throw AppError.badRequest("Attach one file in the photo field");
  const photo = files.photo?.[0];
  if (!photo) throw AppError.badRequest("Attach one file in the photo field");
  res.status(201).json({
    photo: describe(photo),
    documents: (files.documents ?? []).map(describe),
  });
}

export function textOnly(req: Request, res: Response) {
  res.status(201).json({ fields: req.body });
}

export function uploadAny(req: Request, res: Response) {
  const files = req.files;
  if (!Array.isArray(files) || files.length === 0) {
    throw AppError.badRequest("Attach at least one file");
  }
  res.status(201).json({ files: files.map(describe) });
}

const STORED_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp|pdf)$/i;

export function downloadFile(req: Request, res: Response) {
  const filename = String(req.params.filename);
  if (!STORED_NAME.test(filename)) throw AppError.notFound("File");
  res.download(path.join(UPLOAD_DIR, filename), (err) => {
    if (!err || res.headersSent) return;
    res.status(404).json({ error: "not_found", message: "File not found" });
  });
}
