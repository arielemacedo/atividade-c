import { state } from "./state.js";

export function render() {
  renderFormError();
  renderPatientList();
  renderPhotoPreview();
  const patientButton = document.querySelector("#patient-form button");
  patientButton.disabled = state.savingPatient;
  patientButton.textContent = state.savingPatient ? "Cadastrando..." : "Cadastrar";
  document.getElementById("status-message").textContent = state.statusMessage;
}
function renderFormError() {
  const container = document.getElementById("form-error-container");
  container.replaceChildren();
  for (const field of ["name", "birthDate", "nationalId"]) {
    const input = document.querySelector(`#patient-form [name="${field}"]`);
    const messages = state.fieldErrors[field] ?? [];
    input.setAttribute("aria-invalid", String(messages.length > 0));
    document.getElementById(`${field}-error`).textContent = messages.join(" ");
  }
  if (!state.formError) return;
  const box = document.createElement("div");
  box.className = "form-error";
  box.textContent = state.formError;
  container.appendChild(box);
}
function renderPatientList() {
  const list = document.getElementById("patient-list");
  const select = document.getElementById("photo-patient");
  list.replaceChildren();
  select.replaceChildren(new Option("Selecione um paciente", ""));
  for (const patient of state.patients) {
    select.add(new Option(patient.name, String(patient.id)));
    const li = document.createElement("li");
    li.className = "patient-card";
    li.dataset.patientId = patient.id;
    const photo = document.createElement(patient.photoUrl ? "img" : "div");
    photo.className = "patient-card__photo";
    if (patient.photoUrl) { photo.src = patient.photoUrl; photo.alt = `Foto de ${patient.name}`; }
    const content = document.createElement("div");
    const name = document.createElement("p");
    name.className = "patient-card__name";
    name.textContent = patient.name;
    const meta = document.createElement("p");
    meta.className = "patient-card__meta";
    meta.textContent = `CNS ${patient.nationalId} · ${patient.active ? "ativo" : "inativo"}`;
    content.append(name, meta);
    li.append(photo, content);
    list.appendChild(li);
  }
  select.value = state.selectedPatientId;
}
function renderPhotoPreview() {
  const preview = document.getElementById("photo-preview");
  preview.hidden = !state.previewUrl;
  if (state.previewUrl) preview.src = state.previewUrl;
  else preview.removeAttribute("src");
  const button = document.querySelector("#photo-form button");
  button.disabled = state.uploadingPhoto || !state.previewUrl || !state.selectedPatientId;
  button.textContent = state.uploadingPhoto ? "Enviando..." : "Enviar foto";
  document.getElementById("photo-file").disabled = state.uploadingPhoto;
  document.getElementById("photo-patient").disabled = state.uploadingPhoto;
}
