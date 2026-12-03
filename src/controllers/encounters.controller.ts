import type { Request, Response } from "express";
import { encountersService } from "../services/encounters.service.ts";
export const encountersController = {
  list(req: Request<{ id: string }>, res: Response) {
    res.status(200).json(encountersService.list(req.params.id));
  },
  create(req: Request<{ id: string }>, res: Response) {
    res.status(201).json(encountersService.create(req.params.id, req.body));
  },
};
