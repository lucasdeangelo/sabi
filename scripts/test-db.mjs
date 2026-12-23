// Testes do banco no Supabase LOCAL (npm run db:start). Cada arquivo roda em uma transação desfeita no fim.
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";

const CONTEINER = "supabase_db_saber-facil";
let falhas = 0;
for (const nome of readdirSync("tests/database").filter((n) => n.endsWith(".sql")).sort()) {
  const sql = `begin;\n${readFileSync(`tests/database/${nome}`, "utf8")}\nrollback;\n`;
  const r = spawnSync("docker", ["exec", "-i", CONTEINER, "psql", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-q", "-o", "/dev/null"], { input: sql, encoding: "utf8" });
  if (r.error) throw r.error;
  const ok = r.status === 0;
  if (!ok) falhas++;
  console.log(`${ok ? "ok    " : "FALHOU"} ${nome}${ok ? "" : `\n${r.stderr}`}`);
}
process.exitCode = falhas ? 1 : 0;
