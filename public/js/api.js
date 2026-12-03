const PATIENTS_URL = "/api/patients";

export async function listPatients() {
  const response = await fetch(PATIENTS_URL);
  const body = await response.json();
  if (!response.ok) throw { apiError: body };
  return body;
}
export async function createPatient(patient) {
  const response = await fetch(PATIENTS_URL, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patient),
  });
  const body = await response.json();
  if (!response.ok) throw { apiError: body };
  return body;
}
export async function uploadPatientPhoto(patientId, file) {
  const formData = new FormData();
  formData.append("photo", file);
  const response = await fetch(`${PATIENTS_URL}/${patientId}/photo`, { method: "POST", body: formData });
  const body = await response.json();
  if (!response.ok) throw { apiError: body };
  return body;
}
