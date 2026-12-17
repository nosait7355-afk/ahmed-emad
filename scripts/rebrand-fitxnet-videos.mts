/**
 * Swaps the library's Fitxnet exercise videos (watermarked "Fitxnet.com") for the
 * copies watermarked "Omda Fit" in `تمارين fitxnet - علامة Omda Fit/`.
 *
 * - Matches each exercise by its import key (importSource="fitxnet", externalId=<folder>/<name>).
 * - Uploads under a new public id ("omda-…") so the old Fitxnet assets stay on
 *   Cloudinary untouched; nothing is deleted.
 * - Writes the previous videoUrl/videoPublicId of every changed exercise to
 *   data/video-rebrand-backup.json (git-ignored) before touching the database.
 * - Idempotent: exercises already pointing at an "omda-" asset are skipped.
 *
 * Dry run:  npx tsx scripts/rebrand-fitxnet-videos.mts
 * Apply:    npx tsx scripts/rebrand-fitxnet-videos.mts --apply
 * Revert:   npx tsx scripts/rebrand-fitxnet-videos.mts --revert
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { createHash } from "node:crypto";

for (const line of readFileSync(resolve(process.cwd(), ".env.local"), "utf-8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
  if (!m) continue;
  let val = m[2].trim();
  if (/^(["']).*\1$/.test(val)) val = val.slice(1, -1);
  if (!(m[1] in process.env)) process.env[m[1]] = val;
}

const SRC = resolve(process.cwd(), "تمارين fitxnet - علامة Omda Fit");
const FOLDER = "ahmed-emad/system/exercises";
const BACKUP = resolve(process.cwd(), "data/video-rebrand-backup.json");
const APPLY = process.argv.includes("--apply");
const REVERT = process.argv.includes("--revert");

async function upload(path: string, publicId: string) {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME!;
  const key = process.env.CLOUDINARY_API_KEY!;
  const secret = process.env.CLOUDINARY_API_SECRET!;
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const params: Record<string, string> = { folder: FOLDER, overwrite: "true", public_id: publicId, timestamp };
  const toSign = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  const form = new FormData();
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  form.append("api_key", key);
  form.append("signature", createHash("sha1").update(toSign + secret).digest("hex"));
  form.append("file", new Blob([readFileSync(path)], { type: "video/mp4" }));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/video/upload`, { method: "POST", body: form });
  const body = (await res.json()) as { secure_url?: string; public_id?: string; error?: { message: string } };
  if (!res.ok || !body.secure_url) throw new Error(body.error?.message ?? `HTTP ${res.status}`);
  return { url: body.secure_url, publicId: body.public_id! };
}

type Backup = Record<string, { externalId: string; videoUrl?: string; videoPublicId?: string }>;

async function main() {
  const mongoose = (await import("mongoose")).default;
  await mongoose.connect(process.env.MONGODB_URI!, { dbName: process.env.MONGODB_DB ?? "trainygo" });
  const col = mongoose.connection.db!.collection("exercises");

  if (REVERT) {
    const backup: Backup = JSON.parse(readFileSync(BACKUP, "utf-8"));
    let n = 0;
    for (const [id, old] of Object.entries(backup)) {
      await col.updateOne({ _id: new mongoose.Types.ObjectId(id) }, { $set: { videoUrl: old.videoUrl, videoPublicId: old.videoPublicId, updatedAt: new Date() } });
      n++;
    }
    console.log(`Reverted ${n} exercises`);
    await mongoose.disconnect();
    return;
  }

  const backup: Backup = existsSync(BACKUP) ? JSON.parse(readFileSync(BACKUP, "utf-8")) : {};
  const docs = await col.find({ importSource: "fitxnet" }).project({ externalId: 1, videoUrl: 1, videoPublicId: 1 }).toArray();
  let done = 0, skipped = 0, missing = 0, failed = 0;
  for (const d of docs) {
    const file = join(SRC, `${d.externalId}.mp4`);
    const oldId = String(d.videoPublicId ?? "");
    const leaf = oldId.split("/").pop() ?? "";
    if (leaf.startsWith("omda-")) { skipped++; continue; }
    if (!existsSync(file)) { missing++; console.warn(`– no Omda Fit file for ${d.externalId}`); continue; }
    const newLeaf = leaf.startsWith("fitxnet-") ? "omda-" + leaf.slice("fitxnet-".length)
      : "omda-" + createHash("sha1").update(String(d.externalId)).digest("hex").slice(0, 12);
    if (!APPLY) { done++; continue; }
    try {
      backup[String(d._id)] ??= { externalId: d.externalId, videoUrl: d.videoUrl, videoPublicId: d.videoPublicId };
      mkdirSync(resolve(process.cwd(), "data"), { recursive: true });
      writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
      const { url, publicId } = await upload(file, newLeaf);
      await col.updateOne({ _id: d._id }, { $set: { videoUrl: url, videoPublicId: publicId, updatedAt: new Date() } });
      done++;
      if (done % 20 === 0) console.log(`… ${done}`);
    } catch (e) {
      failed++;
      console.error(`✗ ${d.externalId}: ${e instanceof Error ? e.message : e}`);
    }
  }
  console.log(`${APPLY ? "Updated" : "Would update"} ${done}, already done ${skipped}, no file ${missing}, failed ${failed} (of ${docs.length})`);
  await mongoose.disconnect();
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
