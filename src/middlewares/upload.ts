import multer from "multer";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { open } from "node:fs/promises";
import { UnprocessableEntityError } from "../errors/HttpError.ts";

mkdirSync("uploads", { recursive: true });
export const uploadPhoto = multer({
  storage: multer.diskStorage({
    destination: "uploads",
    filename(_req, file, callback) {
      callback(null, `${randomUUID()}.${file.mimetype === "image/png" ? "png" : "jpg"}`);
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 0, parts: 2 },
  fileFilter(_req, file, callback) {
    if (file.mimetype !== "image/jpeg" && file.mimetype !== "image/png") {
      callback(new UnprocessableEntityError("Apenas fotos JPEG e PNG são aceitas."));
    } else {
      callback(null, true);
    }
  },
});

export async function verifyPhoto(file: Express.Multer.File) {
  const handle = await open(file.path, "r");
  try {
    const header = Buffer.alloc(8);
    const { bytesRead } = await handle.read(header, 0, 8, 0);
    // O MIME vem do cliente; conferir a assinatura também rejeita texto renomeado.
    const png = bytesRead === 8 && header.equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const jpeg = bytesRead >= 3 && header[0] === 255 && header[1] === 216 && header[2] === 255;
    if (!(file.mimetype === "image/png" ? png : jpeg)) {
      throw new UnprocessableEntityError("O conteúdo do arquivo não corresponde a uma foto JPEG ou PNG.");
    }
  } finally {
    await handle.close();
  }
}
