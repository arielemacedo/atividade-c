import type { Request, Response } from "express";
import { patientsService } from "../services/patients.service.ts";
export const patientsController = {
  list(_req: Request, res: Response) { res.status(200).json(patientsService.list()); },
  getById(req: Request<{ id: string }>, res: Response) {
    res.status(200).json(patientsService.getById(req.params.id));
  },
  create(req: Request, res: Response) { res.status(201).json(patientsService.create(req.body)); },
};
