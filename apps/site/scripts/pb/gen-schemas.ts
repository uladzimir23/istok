/**
 * Генератор Zod-схем из PocketBase-коллекций.
 * Выход: packages/pb-schemas/src/generated/<name>.ts
 *
 * Запуск:
 *   PB_ADMIN_EMAIL=... PB_ADMIN_PASS=... bun scripts/pb/gen-schemas.ts
 *
 * Коллекции в SKIP не генерируются (управляются вручную).
 */
import * as fs from "node:fs";
import * as path from "node:path";

const PB_URL = process.env.PB_URL ?? "http://127.0.0.1:8090";
const EMAIL  = process.env.PB_ADMIN_EMAIL;
const PASS   = process.env.PB_ADMIN_PASS;
if (!EMAIL || !PASS) throw new Error("PB_ADMIN_EMAIL и PB_ADMIN_PASS обязательны");

const OUT_DIR = path.resolve(process.cwd(), "../../packages/pb-schemas/src/generated");

// Коллекции с ручными богатыми схемами — генератор их пропускает.
const SKIP = new Set(["products", "projects", "leads"]);

// Системные коллекции PB — пропускаем всегда.
const SYSTEM_PREFIX = "_";

// ── PB field → Zod-выражение ───────────────────────────────────────────────

interface PbField {
  name: string;
  type: string;
  required: boolean;
  values?: string[];       // select
  maxSelect?: number;      // select, file, relation
  maxSize?: number;        // text, json
}

function fieldToZod(f: PbField): string | null {
  // Пропускаем системные поля — они есть в RecordModel, не нужны в схеме.
  if (["id", "collectionId", "collectionName", "expand"].includes(f.name)) return null;

  let expr: string;

  switch (f.type) {
    case "text":
    case "editor":
      expr = f.required ? "z.string().min(1)" : "z.string().optional()";
      break;

    case "email":
      expr = f.required ? "z.string().email()" : "z.string().email().optional()";
      break;

    case "url":
      expr = f.required ? "z.string().url()" : "z.string().url().optional()";
      break;

    case "number":
      expr = f.required ? "z.number()" : "z.number().optional()";
      break;

    case "bool":
      expr = f.required ? "z.boolean()" : "z.boolean().optional()";
      break;

    case "date":
    case "autodate":
      // Autodate всегда присутствует, date — опционально
      expr = f.type === "autodate" || f.required
        ? "z.string()"
        : "z.string().optional()";
      break;

    case "select": {
      if (!f.values?.length) {
        expr = "z.string().optional()";
        break;
      }
      const enumLiteral = `z.enum([${f.values.map((v) => JSON.stringify(v)).join(", ")}])`;
      if ((f.maxSelect ?? 1) > 1) {
        expr = `z.array(${enumLiteral}).optional()`;
      } else {
        expr = f.required ? enumLiteral : `${enumLiteral}.optional()`;
      }
      break;
    }

    case "file":
      if ((f.maxSelect ?? 1) === 1) {
        expr = "z.string().optional()";
      } else {
        expr = "z.array(z.string()).default([])";
      }
      break;

    case "relation":
      if ((f.maxSelect ?? 1) === 1) {
        expr = f.required ? "z.string()" : "z.string().optional()";
      } else {
        expr = "z.array(z.string()).default([])";
      }
      break;

    case "json":
      expr = "z.unknown().optional()";
      break;

    default:
      expr = "z.unknown().optional()";
  }

  return `  ${f.name}: ${expr}`;
}

// Capitalise first letter for type/const names
function pascal(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Простая сингуляризация: editors→Editor, users→User, leads→Lead.
// Не затрагивает слова, не оканчивающиеся на 's', или системные аббревиатуры.
function singular(s: string): string {
  if (s.endsWith("ies")) return s.slice(0, -3) + "y"; // categories→category
  if (s.endsWith("sses") || s.endsWith("xes") || s.endsWith("zes")) return s.slice(0, -2); // passes→pass
  if (s.endsWith("s") && s.length > 2) return s.slice(0, -1);
  return s;
}

// ── Генерация файла для одной коллекции ───────────────────────────────────

function generateFile(name: string, fields: PbField[]): string {
  const typeName = pascal(singular(name));
  const lines: string[] = [];

  // Собираем enum-константы для select-полей
  const enumFields = fields.filter(
    (f) => f.type === "select" && f.values?.length && (f.maxSelect ?? 1) === 1,
  );
  const hasEnums = enumFields.length > 0;

  lines.push(`// @generated — do not edit. Run: bun scripts/pb/gen-schemas.ts`);
  lines.push(`import { z } from "zod";`);
  lines.push("");

  // Enum-константы
  for (const f of enumFields) {
    const enumName = `${typeName}${pascal(f.name)}`;
    lines.push(`export const ${enumName} = z.enum([${f.values!.map((v) => JSON.stringify(v)).join(", ")}]);`);
    lines.push(`export type ${enumName} = z.infer<typeof ${enumName}>;`);
    lines.push("");
  }

  // Основной объект
  lines.push(`export const ${typeName} = z.object({`);
  for (const f of fields) {
    // Для select-полей с enum-константой — ссылаемся на неё
    if (f.type === "select" && f.values?.length && (f.maxSelect ?? 1) === 1) {
      const enumName = `${typeName}${pascal(f.name)}`;
      const expr = f.required ? enumName : `${enumName}.optional()`;
      lines.push(`  ${f.name}: ${expr},`);
      continue;
    }
    const expr = fieldToZod(f);
    if (expr !== null) lines.push(`${expr},`);
  }
  lines.push(`});`);
  lines.push(`export type ${typeName} = z.infer<typeof ${typeName}>;`);
  lines.push("");

  return lines.join("\n");
}

// ── Главный поток ──────────────────────────────────────────────────────────

async function main() {
  // Auth
  const authRes = await fetch(`${PB_URL}/api/collections/_superusers/auth-with-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identity: EMAIL, password: PASS }),
  });
  if (!authRes.ok) throw new Error(`Auth failed: ${authRes.status}`);
  const { token } = (await authRes.json()) as { token: string };

  // Fetch all collections
  const colRes = await fetch(`${PB_URL}/api/collections?page=1&perPage=200`, {
    headers: { Authorization: token },
  });
  if (!colRes.ok) throw new Error(`Failed to fetch collections: ${colRes.status}`);
  const { items } = (await colRes.json()) as { items: Array<{ name: string; fields: PbField[] }> };

  // Очищаем каталог перед генерацией — генератор владеет им целиком.
  if (fs.existsSync(OUT_DIR)) {
    for (const f of fs.readdirSync(OUT_DIR)) fs.unlinkSync(path.join(OUT_DIR, f));
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const generated: string[] = [];

  for (const col of items) {
    if (col.name.startsWith(SYSTEM_PREFIX)) continue;
    if (SKIP.has(col.name)) {
      console.log(`  skip  ${col.name} (manual)`);
      continue;
    }

    const content = generateFile(col.name, col.fields);
    const outFile = path.join(OUT_DIR, `${col.name}.ts`);
    fs.writeFileSync(outFile, content);
    generated.push(col.name);
    console.log(`  gen   ${col.name} → generated/${col.name}.ts`);
  }

  // Barrel: generated/index.ts
  const barrelContent = [
    `// @generated — do not edit. Run: bun scripts/pb/gen-schemas.ts`,
    ...generated.map((n) => `export * from "./${n}";`),
    "",
  ].join("\n");
  fs.writeFileSync(path.join(OUT_DIR, "index.ts"), barrelContent);

  // Ensure packages/pb-schemas/src/index.ts re-exports generated
  const mainIndex = path.resolve(OUT_DIR, "../index.ts");
  let mainContent = fs.readFileSync(mainIndex, "utf8");
  const generatedExport = `export * from "./generated";`;
  if (!mainContent.includes(generatedExport)) {
    mainContent = mainContent.trimEnd() + "\n" + generatedExport + "\n";
    fs.writeFileSync(mainIndex, mainContent);
    console.log(`  updated packages/pb-schemas/src/index.ts`);
  }

  console.log(`✓ generated ${generated.length} schemas → packages/pb-schemas/src/generated/`);
}

main().catch((e) => {
  console.error("✗", e?.message ?? e);
  process.exit(1);
});
