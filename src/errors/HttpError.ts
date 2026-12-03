export class HttpError extends Error {
  constructor(public statusCode: number, message: string, public details: unknown = null) {
    super(message);
    this.name = new.target.name;
  }
}
export class BadRequestError extends HttpError {
  constructor(message = "Requisição inválida.", details: unknown = null) { super(400, message, details); }
}
export class NotFoundError extends HttpError {
  constructor(message = "Paciente nao encontrado.") { super(404, message); }
}
export class ConflictError extends HttpError {
  constructor(message = "Ja existe um paciente com este CNS.") { super(409, message); }
}
export class UnprocessableEntityError extends HttpError {
  constructor(message = "Envie uma foto JPEG ou PNG.") { super(422, message); }
}
export class PayloadTooLargeError extends HttpError {
  constructor(message = "A foto deve ter no máximo 2 MB.") { super(413, message); }
}
