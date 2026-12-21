import express from 'express'
import { pool } from './shared/db.js'
import { usersRouter, authRouter } from './modules/auth/index.js'
import { requireAuth, requireRole } from './shared/auth.middleware.js'
import { AppError } from './shared/errors.js'
import { ZodError } from 'zod'
import { Request, Response, NextFunction } from 'express'
import { employersRouter } from './modules/employers/employers.routes.js'
import { uploadsRouter } from './modules/uploads/upload.routes.js'

export function createApp(){
    const app = express()
    app.get('/health', (_req, res) => {
        res.json({ok: true})
    })

    app.get("/health/db", async (_req, res) => {
const result = await pool.query("SELECT now() AS time");
  res.json({ status: "ok", dbTime: result.rows[0]?.time });
    })
    app.use(express.json())
    app.use('/api/v1/auth', authRouter);
    app.use('/api/v1/users', requireAuth, requireRole("op_admin"), usersRouter);
    app.use('/api/v1/employers', requireAuth, requireRole("op_admin"), employersRouter);
    app.use('/api/v1/uploads', requireAuth, requireRole("op_admin"), uploadsRouter);
    app.use((_req, res) => {
        res.status(404).json({ error: "not_found", message: "Route not found" });
      });
    
      // 4. Error handler: must be LAST, with exactly 4 parameters
      app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
        if (err instanceof AppError) {
          res.status(err.status).json({ error: err.code, message: err.message });
          return;
        }
    
        if (err instanceof ZodError) {
          res.status(400).json({
            error: "validation_error",
            issues: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
          });
          return;
        }

        res.status(500).json({ error: "internal_error", message: "Internal server error" });
      });

    return app
}



//A name that starts with _ is TypeScript's signal for "left unused on purpose," so _req gets no hint.