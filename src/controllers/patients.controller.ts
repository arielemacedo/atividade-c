import type { Request, Response, NextFunction } from "express";
import { unlink } from "node:fs/promises";
import { UnprocessableEntityError } from "../errors/HttpError.ts";
import { verifyPhoto } from "../middlewares/upload.ts";
import { patientsService } from "../services/patients.service.ts";
export const patientsController = {
  requirePatient(req: Request<{ id: string }>, _res: Response, next: NextFunction) {
    patientsService.getById(req.params.id);
    next();
  },
  async uploadPhoto(req: Request<{ id: string }>, res: Response) {
    if (!req.file) throw new UnprocessableEntityError();
    try {
      await verifyPhoto(req.file);
      res.status(200).json(patientsService.setPhoto(req.params.id, req.file.filename));
    } catch (error) {
      await unlink(req.file.path).catch(() => {});
      throw error;
    }
  },
  list(_req: Request, res: Response) { res.status(200).json(patientsService.list()); },
  getById(req: Request<{ id: string }>, res: Response) {
    res.status(200).json(patientsService.getById(req.params.id));
  },
  create(req: Request, res: Response) { res.status(201).json(patientsService.create(req.body)); },
};
