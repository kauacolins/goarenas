// Aplica as migrations no build só quando é seguro (ver docs/DEPLOY.md).
// Deploy de preview da Vercel não pode alterar o banco antes do merge.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const { VERCEL_ENV, RUN_MIGRATIONS } = process.env;

if (VERCEL_ENV !== "production" && RUN_MIGRATIONS !== "true") {
  console.warn(
    `migrations puladas: VERCEL_ENV=${VERCEL_ENV ?? "(não definida)"}`,
  );
  process.exit(0);
}

console.log(
  `aplicando migrations: VERCEL_ENV=${VERCEL_ENV ?? "(não definida)"}, RUN_MIGRATIONS=${RUN_MIGRATIONS ?? "(não definida)"}`,
);

// Chama o CLI pelo Node, sem depender do PATH nem de shell.
const prismaCli = createRequire(import.meta.url).resolve(
  "prisma/build/index.js",
);
const { status, signal, error } = spawnSync(
  process.execPath,
  [prismaCli, "migrate", "deploy"],
  { stdio: "inherit" },
);

if (error) console.error("falha ao executar o prisma:", error.message);
if (signal) console.error(`prisma interrompido pelo sinal ${signal}`);

// status é null quando o processo nem rodou ou foi morto: também é falha.
process.exit(status ?? 1);
