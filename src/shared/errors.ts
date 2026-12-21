//error -role -describes what went wrong -useby- services and repositories

export class AppError extends Error {
    constructor(
      public readonly status: number,
      public readonly code: string,
      message: string,
    ) {
      super(message);
    }
  
    static notFound(what: string) {
      return new AppError(404, "not_found", `${what} not found`);
    }
  
    static conflict(message: string) {
      return new AppError(409, "conflict", message);
    }

    static databaseError(message: string) {
      return new AppError(500, "database_error", message);
    }

    static unauthorized(message: string) {
      return new AppError(401, "unauthorized", message);
    }

    static forbidden(message: string) {
      return new AppError(403, "forbidden", message);
    }

    static tooManyRequests(message: string) {
      return new AppError(429, "too_many_requests", message);
    }

    static serviceUnavailable(message = "Service unavailable") {
      return new AppError(503, "service_unavailable", message);
    }
   
    static unprocessable(code: string, message: string) {
    return new AppError(422, code, message);
    }

    static badRequest(message: string) {
      return new AppError(400, "bad_request", message);
    }

  }