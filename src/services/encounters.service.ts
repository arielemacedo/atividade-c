import { db } from "../db/database.ts";
import { BadRequestError } from "../errors/HttpError.ts";
import { patientsService } from "./patients.service.ts";
type EncounterRow = {
  id: number; patient_id: number; started_at: string; chief_complaint: string; notes: string | null;
};
function toEncounterJson(row: EncounterRow) {
  return { id: row.id, patientId: row.patient_id, startedAt: row.started_at,
    chiefComplaint: row.chief_complaint, notes: row.notes };
}
export const encountersService = {
  list(patientId: string) {
    patientsService.getById(patientId);
    const rows = db.prepare(
      "SELECT * FROM encounters WHERE patient_id = ? ORDER BY started_at DESC"
    ).all(patientId) as EncounterRow[];
    return rows.map(toEncounterJson);
  },
  create(patientId: string, data: { startedAt?: unknown; chiefComplaint?: unknown; notes?: unknown } | null) {
    patientsService.getById(patientId);
    const { startedAt, chiefComplaint, notes } = data ?? {};
    if (typeof chiefComplaint !== "string" || !chiefComplaint.trim()) throw new BadRequestError("O campo 'chiefComplaint' e obrigatorio.");
    if (typeof startedAt !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(startedAt)) {
      throw new BadRequestError("O campo 'startedAt' e obrigatorio no formato AAAA-MM-DDTHH:MM.");
    }
    const result = db.prepare(
      "INSERT INTO encounters (patient_id, started_at, chief_complaint, notes) VALUES (?, ?, ?, ?)"
    ).run(patientId, startedAt, chiefComplaint.trim(), typeof notes === "string" && notes.trim() ? notes.trim() : null);
    return toEncounterJson(db.prepare("SELECT * FROM encounters WHERE id = ?").get(result.lastInsertRowid) as EncounterRow);
  },
};
