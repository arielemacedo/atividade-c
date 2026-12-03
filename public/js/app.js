import { listPatients, createPatient, uploadPatientPhoto } from "./api.js";
import { state, setPatients, addPatient, updatePatient, clearFormError } from "./state.js";
import { render } from "./render.js";
import { renderApiError } from "./errors.js";

async function init() {
  try { setPatients(await listPatients()); }
  catch (error) { renderApiError(error.apiError); }
  render();
}
document.getElementById("patient-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (state.savingPatient) return;
  clearFormError();
  state.statusMessage = "";
  state.savingPatient = true;
  render();
  const form = event.target;
  try {
    const created = await createPatient({
      name: form.elements.name.value,
      birthDate: form.elements.birthDate.value,
      nationalId: form.elements.nationalId.value,
    });
    addPatient(created);
    state.selectedPatientId = String(created.id);
    state.statusMessage = "Paciente cadastrado. Você já pode enviar a foto.";
    form.reset();
  } catch (error) { renderApiError(error.apiError); }
  finally { state.savingPatient = false; render(); }
});
document.getElementById("photo-patient").addEventListener("change", (event) => {
  state.selectedPatientId = event.target.value;
  render();
});
const photoInput = document.getElementById("photo-file");
photoInput.addEventListener("change", () => {
  if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
  state.previewUrl = photoInput.files[0] ? URL.createObjectURL(photoInput.files[0]) : null;
  state.statusMessage = "";
  clearFormError();
  render();
});
document.getElementById("photo-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (state.uploadingPhoto) return;
  const file = photoInput.files[0];
  if (!file || !state.selectedPatientId) return;
  clearFormError();
  state.statusMessage = "";
  state.uploadingPhoto = true;
  render();
  try {
    updatePatient(await uploadPatientPhoto(state.selectedPatientId, file));
    URL.revokeObjectURL(state.previewUrl);
    state.previewUrl = null;
    photoInput.value = "";
    state.statusMessage = "Foto atualizada com sucesso.";
  } catch (error) { renderApiError(error.apiError); }
  finally { state.uploadingPhoto = false; render(); }
});
window.addEventListener("pagehide", () => {
  if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
});
init();
