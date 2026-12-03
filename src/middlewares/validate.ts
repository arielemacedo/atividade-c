import type { RequestHandler } from "express";
import { z } from "zod";
import { BadRequestError } from "../errors/HttpError.ts";

export function validate(schema: z.ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const { fieldErrors, formErrors } = z.flattenError(result.error);
      throw new BadRequestError("Confira os campos informados.", {
        ...fieldErrors, ...(formErrors.length ? { body: formErrors } : {}),
      });
    }
    req.body = result.data;
    next();
  };
}
