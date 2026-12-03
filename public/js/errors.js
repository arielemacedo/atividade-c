import { setFormError } from "./state.js";
import { render } from "./render.js";

export function renderApiError(body) {
  setFormError(body?.error?.message ?? "Não foi possível concluir a operação.", body?.error?.details ?? {});
  render();
}
