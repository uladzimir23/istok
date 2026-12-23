/**
 * Одноразовый скрипт: синхронизация products + projects из локального PB → прод PB.
 * Запуск: bun scripts/pb/sync-to-prod.ts
 */
import * as fs from "node:fs";
import * as path from "node:path";
import * as os from "node:os";
import PocketBase from "pocketbase";

const LOCAL = process.env.LOCAL_PB_URL ?? "http://127.0.0.1:8092";
const PROD  = process.env.PROD_PB_URL  ?? "https://admin.istokmebel.by";
const EMAIL = process.env.PROD_EMAIL ?? (() => { throw new Error("PROD_EMAIL обязателен"); })();
const PASS  = process.env.PROD_PASS  ?? (() => { throw new Error("PROD_PASS обязателен"); })();

const local = new PocketBase(LOCAL);
const prod  = new PocketBase(PROD);
local.autoCancellation(false);
prod.autoCancellation(false);

const SKIP = new Set(["id","collectionId","collectionName","created","updated","expand"]);
const PHOTO_FIELDS = new Set(["photos","photo"]);

async function downloadFile(baseUrl: string, collection: string, id: string, filename: string): Promise<string> {
  const url = `${baseUrl}/api/files/${collection}/${id}/${filename}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const tmp = path.join(os.tmpdir(), `pb-sync-${filename}`);
  fs.writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
  return tmp;
}

async function syncRecord(
  collection: string,
  rec: Record<string, unknown>,
  photoField: string,
  multiPhoto: boolean,
) {
  const slug = rec.slug as string;
  process.stdout.write(`  ${slug}: `);

  // Данные без фото и системных полей
  const data: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rec)) {
    if (!SKIP.has(k) && !PHOTO_FIELDS.has(k) && v !== null && v !== undefined && v !== "") {
      data[k] = v;
    }
  }

  // 1. Создаём/обновляем запись через JSON
  let recordId: string;
  try {
    const existing = await prod.collection(collection).getFirstListItem(`slug="${slug}"`);
    await prod.collection(collection).update(existing.id, data);
    recordId = existing.id;
    process.stdout.write("updated");
  } catch {
    const created = await prod.collection(collection).create(data);
    recordId = created.id;
    process.stdout.write("created");
  }

  // 2. Загружаем фото отдельно через FormData
  const photoValues = multiPhoto
    ? (rec[photoField] as string[] ?? [])
    : (rec[photoField] ? [rec[photoField] as string] : []);

  if (photoValues.length > 0) {
    const form = new FormData();
    const tmpFiles: string[] = [];
    for (const filename of photoValues) {
      try {
        const tmp = await downloadFile(LOCAL, collection, rec.id as string, filename);
        form.append(photoField, new File([fs.readFileSync(tmp)], filename));
        tmpFiles.push(tmp);
      } catch (e) {
        process.stdout.write(` ⚠dl(${filename})`);
      }
    }
    if (tmpFiles.length > 0) {
      await prod.collection(collection).update(recordId, form);
      process.stdout.write(` +${tmpFiles.length}📷`);
      tmpFiles.forEach(f => fs.unlinkSync(f));
    }
  }

  console.log("");
}

async function syncCollection(collection: string, photoField: string, multiPhoto: boolean) {
  console.log(`\n── ${collection} ────────────────────────`);
  const records = await local.collection(collection).getFullList({ sort: "created" });
  console.log(`Local: ${records.length}`);
  for (const rec of records) {
    try {
      await syncRecord(collection, rec as Record<string, unknown>, photoField, multiPhoto);
    } catch (e) {
      console.log(`  ERROR: ${(e as Error).message}`);
    }
  }
}

async function main() {
  const LOCAL_EMAIL = process.env.LOCAL_EMAIL;
  const LOCAL_PASS  = process.env.LOCAL_PASS;
  if (!LOCAL_EMAIL || !LOCAL_PASS) throw new Error("LOCAL_EMAIL и LOCAL_PASS обязательны");
  await local.collection("_superusers").authWithPassword(LOCAL_EMAIL, LOCAL_PASS);
  console.log(`✓ Local auth OK`);
  await prod.collection("_superusers").authWithPassword(EMAIL, PASS);
  console.log(`✓ Prod auth OK → ${PROD}`);

  await syncCollection("products", "photos", true);
  await syncCollection("projects", "photo", false);

  console.log("\n✓ Sync complete");
}

main().catch(e => {
  console.error("✗", e?.message ?? e);
  if (e?.response) console.error("response:", JSON.stringify(e.response));
  process.exit(1);
});
