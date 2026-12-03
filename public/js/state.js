export const state = {
  patients: [], formError: null, fieldErrors: {},
  previewUrl: null, selectedPatientId: "", savingPatient: false, uploadingPhoto: false, statusMessage: "",
};
export function setPatients(patients) { state.patients = patients; }
export function addPatient(patient) {
  state.patients = [...state.patients, patient].sort((a, b) => a.name.localeCompare(b.name));
}
export function updatePatient(patient) {
  state.patients = state.patients.map((item) => item.id === patient.id ? patient : item);
}
export function setFormError(message, fieldErrors = {}) {
  state.formError = message;
  state.fieldErrors = fieldErrors;
  state.statusMessage = "";
}
export function clearFormError() { state.formError = null; state.fieldErrors = {}; }
