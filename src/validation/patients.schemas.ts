import { z } from "zod";
export const createPatientSchema = z.object({
  name: z.string({ error: "Informe o nome." }).trim().min(1, "O nome não pode ser vazio."),
  birthDate: z.iso.date({ error: "Informe uma data válida no formato AAAA-MM-DD." }),
  nationalId: z.string({ error: "Informe o CNS." }).trim().min(1, "O CNS não pode ser vazio."),
});
export type CreatePatientInput = z.infer<typeof createPatientSchema>;
