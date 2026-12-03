import express from "express";
import { patientsRouter } from "./routes/patients.routes.ts";
import { encountersRouter } from "./routes/encounters.routes.ts";
import { errorHandler } from "./middlewares/errorHandler.ts";
import { NotFoundError } from "./errors/HttpError.ts";
const app = express();
const PORT = Number(process.env.PORT ?? 3000);
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads", {
  setHeaders(res) { res.setHeader("X-Content-Type-Options", "nosniff"); },
}));
app.get("/api/health", (_req, res) => { res.json({ status: "ok" }); });
app.use("/api/patients", patientsRouter);
app.use("/api/patients/:id/encounters", encountersRouter);
app.use((_req, _res) => { throw new NotFoundError("Rota não encontrada."); });
app.use(errorHandler);
app.listen(PORT, () => { console.log(`Mini-Prontuário no ar em http://localhost:${PORT}`); });
