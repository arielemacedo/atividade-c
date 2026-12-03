import assert from "node:assert/strict";
import { test } from "node:test";
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { createServer } from "node:net";
import Database from "better-sqlite3";

test("API: pacientes, atendimentos e contrato de erros", async () => {
  const root = resolve(import.meta.dirname, "..");
  const workspace = await mkdtemp(join(tmpdir(), "atividade-c-"));
  await mkdir(join(workspace, "database"));
  const db = new Database(join(workspace, "database/prontuario.db"));
  db.exec(await readFile(join(root, "database/schema.sql"), "utf8"));
  db.exec(await readFile(join(root, "database/seed.sql"), "utf8"));
  db.close();
  const socket = createServer();
  await new Promise<void>((resolve) => socket.listen(0, "127.0.0.1", resolve));
  const port = (socket.address() as { port: number }).port;
  await new Promise<void>((resolve) => socket.close(() => resolve()));
  const server = spawn(process.execPath, [join(root, "node_modules/tsx/dist/cli.mjs"), join(root, "src/server.ts")], {
    cwd: workspace, env: { ...process.env, PORT: String(port) }, stdio: ["ignore", "pipe", "pipe"],
  });
  let logs = "";
  server.stdout.on("data", (data) => { logs += data; });
  server.stderr.on("data", (data) => { logs += data; });
  const base = `http://127.0.0.1:${port}`;
  async function request(path: string, status: number, data?: unknown) {
    const response = await fetch(base + path, data === undefined ? {} : {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
    });
    assert.equal(response.status, status, path);
    const body: any = await response.json();
    if (status >= 400) {
      assert.equal(body.error.statusCode, status);
      assert.equal(typeof body.error.message, "string");
      assert.ok(Object.hasOwn(body.error, "details"));
    }
    return body;
  }
  try {
    let ready = false;
    for (let attempt = 0; attempt < 100; attempt++) {
      try { await fetch(base + "/api/health"); ready = true; break; } catch {}
      if (server.exitCode !== null) break;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    assert.ok(ready, logs);
    assert.deepEqual(await request("/api/health", 200), { status: "ok" });
    assert.equal((await request("/api/patients", 200)).length, 5);
    const patient = await request("/api/patients/1", 200);
    assert.deepEqual(patient, { id: 1, name: "Maria da Conceicao Silva", birthDate: "1978-03-14",
      nationalId: "700000000000001", active: true, photoUrl: null });
    await request("/api/patients/9999", 404);
    const input = { name: " Paciente de Teste ", birthDate: "1990-01-01", nationalId: " 888888888888888 " };
    assert.deepEqual(await request("/api/patients", 201, input), {
      id: 6, name: input.name.trim(), birthDate: input.birthDate,
      nationalId: input.nationalId.trim(), active: true, photoUrl: null,
    });
    await request("/api/patients", 409, input);
    await request("/api/patients", 400, { birthDate: "1990-01-01", nationalId: "111111111111111" });
    const encounters = await request("/api/patients/1/encounters", 200);
    assert.equal(encounters.length, 2);
    assert.ok(encounters[0].startedAt > encounters[1].startedAt);
    assert.deepEqual(await request("/api/patients/1/encounters", 201, {
      startedAt: "2026-09-02T10:00", chiefComplaint: " Consulta de rotina ",
    }), { id: 6, patientId: 1, startedAt: "2026-09-02T10:00", chiefComplaint: "Consulta de rotina", notes: null });
    await request("/api/patients/9999/encounters", 404);
    await request("/api/patients/9999/encounters", 404, {});
    await request("/api/patients/1/encounters", 400, {});
    await request("/api/patients/1/encounters", 400, { chiefComplaint: "Consulta", startedAt: "inválido" });
    await request("/api/inexistente", 404);
    const invalid = await request("/api/patients", 400, { name: " ", birthDate: "data-invalida", nationalId: "123" });
    assert.ok(invalid.error.details.name.length);
    assert.ok(invalid.error.details.birthDate.length);
    await request("/api/patients", 400, { name: "Teste", birthDate: "2025-02-30", nationalId: "123" });
    await request("/api/patients", 400, { name: "Teste", birthDate: "2000-01-01", nationalId: " " });
    await request("/api/patients", 400, null);
    const invalidJson = await fetch(base + "/api/patients", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: "{",
    });
    assert.equal(invalidJson.status, 400);
    const malformed = await invalidJson.json() as { error: { statusCode: number } };
    assert.equal(malformed.error.statusCode, 400);
    const png = await readFile(join(root, "tests/fixtures/photo.png"));
    async function photo(status: number, data?: Uint8Array, type = "image/png", id = 1, field = "photo") {
      const form = new FormData();
      if (data) form.append(field, new Blob([new Uint8Array(data)], { type }), "../../foto.png");
      const response = await fetch(base + `/api/patients/${id}/photo`, { method: "POST", body: form });
      const body: any = await response.json();
      assert.equal(response.status, status, JSON.stringify(body));
      if (status >= 400) assert.equal(body.error.statusCode, status);
      return body;
    }
    const uploaded = await photo(200, png);
    assert.match(uploaded.photoUrl, /^\/uploads\/[a-f0-9-]+\.png$/);
    const stored = await fetch(base + uploaded.photoUrl);
    assert.equal(stored.status, 200);
    assert.equal(stored.headers.get("x-content-type-options"), "nosniff");
    assert.deepEqual(Buffer.from(await stored.arrayBuffer()), png);
    assert.equal((await request("/api/patients/1", 200)).photoUrl, uploaded.photoUrl);
    await photo(404, png, "image/png", 9999);
    await photo(422);
    await photo(413, Buffer.alloc(2 * 1024 * 1024 + 1));
    await photo(422, Buffer.from("texto"), "text/plain");
    await photo(422, Buffer.from("texto renomeado"), "image/jpeg");
    await photo(422, png, "image/jpeg");
    await photo(400, png, "image/png", 1, "outro");
    assert.equal((await readdir(join(workspace, "uploads"))).length, 1, "Uploads rejeitados não podem deixar arquivos.");
  } finally {
    server.kill();
    await new Promise<void>((resolve) => { if (server.exitCode !== null) resolve(); else server.once("exit", () => resolve()); });
    await rm(workspace, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
});
