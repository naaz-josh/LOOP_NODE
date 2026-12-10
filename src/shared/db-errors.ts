
type PgLikeError = {
    code?: string;
    constraint?: string;
    cause?: { code?: string; constraint?: string };
  };
  
  function pick(err: unknown) {
    const e = err as PgLikeError;
    return { code: e?.code ?? e?.cause?.code, constraint: e?.constraint ?? e?.cause?.constraint };
  }


  export const isUniqueViolation = (err: unknown) => pick(err).code === "23505";
  export const isForeignKeyViolation = (err: unknown) => pick(err).code === "23503";
  export const constraintName = (err: unknown) => pick(err).constraint;
