import { Router } from "express";
import {
  downloadFile,
  textOnly,
  upload,
  uploadAny,
  uploadArray,
  uploadErrorHandler,
  uploadFields,
  uploadSingle,
} from "./upload.middleware.js";

export const uploadsRouter = Router();

uploadsRouter.post("/single", upload.single("file"), uploadSingle);
uploadsRouter.post("/array", upload.array("files", 5), uploadArray);

const fields = upload.fields([
  { name: "photo", maxCount: 1 },
  { name: "documents", maxCount: 3 },
]);
uploadsRouter.post("/fields", fields, uploadFields);

uploadsRouter.post("/none", upload.none(), textOnly);
uploadsRouter.post("/any", upload.any(), uploadAny);
uploadsRouter.get("/files/:filename", downloadFile);

uploadsRouter.use(uploadErrorHandler);
