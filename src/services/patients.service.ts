import { db } from "../db/database.ts";
import { BadRequestError, ConflictError, NotFoundError } from "../errors/HttpError.ts";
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
  create(data: { name?: unknown; birthDate?: unknown; nationalId?: unknown } | null) {
    const { name, birthDate, nationalId } = data ?? {};
    if (typeof name !== "string" || !name.trim()) throw new BadRequestError("O campo 'name' e obrigatorio e nao pode ser vazio.");
    if (typeof birthDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) throw new BadRequestError("O campo 'birthDate' e obrigatorio e deve estar no formato AAAA-MM-DD.");
    if (typeof nationalId !== "string" || !nationalId.trim()) throw new BadRequestError("O campo 'nationalId' e obrigatorio.");
    if (db.prepare("SELECT id FROM patients WHERE national_id = ?").get(nationalId.trim())) throw new ConflictError();
    const result = db.prepare(
      "INSERT INTO patients (name, birth_date, national_id, active) VALUES (?, ?, ?, 1)"
    ).run(name.trim(), birthDate, nationalId.trim());
    return patientsService.getById(String(result.lastInsertRowid));
  },
};
