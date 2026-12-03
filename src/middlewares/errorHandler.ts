import type { ErrorRequestHandler } from "express";
import { BadRequestError, HttpError, PayloadTooLargeError } from "../errors/HttpError.ts";
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) { next(error); return; }
  let failure: HttpError;
  if (error instanceof HttpError) {
    failure = error;
  } else if (error?.type === "entity.parse.failed") {
    failure = new BadRequestError("O corpo da requisição deve ser um JSON válido.");
  } else if (error?.type === "entity.too.large") {
    failure = new PayloadTooLargeError("O corpo da requisição excede o tamanho permitido.");
  } else {
    console.error(error);
    failure = new HttpError(500, "Erro interno do servidor.");
  }
  res.status(failure.statusCode).json({
    error: { message: failure.message, statusCode: failure.statusCode, details: failure.details },
  });
};
