/**
 * Seed portfolio content from scripts/data/*.json into Firestore.
 *
 *   node scripts/seed-content.mjs blogs                     # dry run: shows what would happen
 *   node scripts/seed-content.mjs projects --write          # adds entries that don't exist yet
 *   node scripts/seed-content.mjs blogs --write --overwrite # also replaces existing ones
 *   node scripts/seed-content.mjs experience --write --overwrite  # replaces content/workExperience
 *
 * npm shortcuts: `npm run seed:blogs`, `npm run seed:projects`, `npm run seed:experience`
 * (append `-- --write`).
 *
 * Uses the service account in .env: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL,
 * FIREBASE_PRIVATE_KEY. Each entry is stored under its "id", so running it twice
 * never creates duplicates, and entries edited in the admin panel are left alone
 * unless --overwrite is passed.
 */
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// Collections: the file holds an array of entries, one document per "id".
// Single documents ("doc"): the file holds the whole document.
const SOURCES = {
  blogs: { file: "scripts/data/blog-posts.json", collection: "blogs" },
  projects: { file: "scripts/data/projects.json", collection: "projects" },
  experience: { file: "scripts/data/experience.json", doc: "content/workExperience" },
};

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = new Set(process.argv.slice(2));
const collectionName = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!SOURCES[collectionName]) {
  console.error(`Usage: node scripts/seed-content.mjs <${Object.keys(SOURCES).join("|")}> [--write] [--overwrite]`);
  process.exit(1);
}
const write = args.has("--write");
const overwrite = args.has("--overwrite");

function readEnv(path) {
  const vars = {};
  try {
    for (const line of readFileSync(path, "utf-8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      let value = m[2];
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      vars[m[1]] = value;
    }
  } catch {
    /* no .env file */
  }
  return vars;
}

const env = { ...readEnv(join(root, ".env")), ...process.env };
const projectId = env.FIREBASE_PROJECT_ID;
const clientEmail = env.FIREBASE_CLIENT_EMAIL;
const privateKey = env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

const source = SOURCES[collectionName];
const data = JSON.parse(readFileSync(join(root, source.file), "utf-8"));
const dryNote = write ? "" : " (dry run — add --write to save)";
console.log(source.doc ? `${source.doc} from ${source.file}${dryNote}` : `${data.length} ${collectionName} in ${source.file}${dryNote}`);

if (!projectId || !clientEmail || !privateKey) {
  console.error("Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL or FIREBASE_PRIVATE_KEY in .env");
  process.exit(1);
}

const db = getFirestore(initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) }));

if (source.doc) {
  const ref = db.doc(source.doc);
  const exists = (await ref.get()).exists;
  if (exists && !overwrite) {
    console.log(`  skip     ${source.doc} (already in Firestore — pass --overwrite to replace it)`);
  } else {
    console.log(`  ${exists ? "replace" : "add    "}  ${source.doc}`);
    if (write) await ref.set(data);
  }
  console.log(write ? "Done." : "Dry run. Nothing was written.");
  process.exit(0);
}

let added = 0;
let replaced = 0;
let skipped = 0;
for (const { id, ...entry } of data) {
  const ref = db.collection(source.collection).doc(id);
  const exists = (await ref.get()).exists;
  if (exists && !overwrite) {
    console.log(`  skip     ${id} (already in Firestore)`);
    skipped++;
    continue;
  }
  console.log(`  ${exists ? "replace" : "add    "}  ${id}  — ${entry.title}`);
  if (write) await ref.set(entry);
  exists ? replaced++ : added++;
}

console.log(
  write
    ? `Done: ${added} added, ${replaced} replaced, ${skipped} skipped.`
    : `Dry run: would add ${added}, replace ${replaced}, skip ${skipped}. Nothing was written.`
);
