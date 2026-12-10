declare global {
    namespace Express {
      interface Request {
        user?: { id: string; role: string; employerId: string | null };
      }
    }
  }
  export {};