import { db } from "../db/database.ts";
import { ConflictError, NotFoundError } from "../errors/HttpError.ts";
import type { CreatePatientInput } from "../validation/patients.schemas.ts";
type PatientRow = {
  id: number; name: string; birth_date: string; national_id: string;
  active: number; photo_path: string | null;
};
function toPatientJson(row: PatientRow) {
  return { id: row.id, name: row.name, birthDate: row.birth_date,
    nationalId: row.national_id, active: row.active === 1, photoUrl: row.photo_path };
}
export const patientsService = {
  list() {
    const rows = db.prepare("SELECT * FROM patients ORDER BY name").all() as PatientRow[];
    return rows.map(toPatientJson);
  },
  getById(id: string) {
    const row = db.prepare("SELECT * FROM patients WHERE id = ?").get(id) as PatientRow | undefined;
    if (!row) throw new NotFoundError();
    return toPatientJson(row);
  },
  setPhoto(id: string, filename: string) {
    patientsService.getById(id);
    db.prepare("UPDATE patients SET photo_path = ? WHERE id = ?").run(`/uploads/${filename}`, id);
    return patientsService.getById(id);
  },
  create({ name, birthDate, nationalId }: CreatePatientInput) {
    if (db.prepare("SELECT id FROM patients WHERE national_id = ?").get(nationalId.trim())) throw new ConflictError();
    const result = db.prepare(
      "INSERT INTO patients (name, birth_date, national_id, active) VALUES (?, ?, ?, 1)"
    ).run(name.trim(), birthDate, nationalId.trim());
    return patientsService.getById(String(result.lastInsertRowid));
  },
};
