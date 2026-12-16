/**
 * Creates (or resets) the two accounts Google Play's reviewers use to test the
 * app — Play Console → App content → App access.
 *
 *   npx tsx scripts/play-review-accounts.mts
 *
 *  - Coach  `play.reviewer.coach` — a SEPARATE demo coach, so reviewers never
 *    see a real client's data. It is never made the primary coach.
 *  - Client `play.reviewer`       — belongs to the demo coach, with an active
 *    subscription, a workout program and a nutrition plan from the system
 *    templates, so every client screen has content.
 *
 * Safe to re-run: existing accounts get a fresh password and are reactivated.
 * Passwords are random and printed once — paste them into Play Console and
 * keep them nowhere else. Uses MONGODB_URI from the environment or .env.local.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnv() {
  try {
    const file = readFileSync(resolve(process.cwd(), ".env.local"), "utf-8");
    for (const line of file.split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
      if (!m) continue;
      let val = m[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
      if (!(m[1] in process.env)) process.env[m[1]] = val;
    }
  } catch {
    /* rely on real env */
  }
}

const COACH_USERNAME = "play.reviewer.coach";
const CLIENT_USERNAME = "play.reviewer";
const CLIENT_PHONE = "01000000099"; // placeholder; reviewers sign in with the username

export async function createReviewAccounts() {
  const { Types } = await import("mongoose");
  const { connectToDatabase } = await import("@/lib/db");
  const { User } = await import("@/models/User");
  const { WorkoutTemplate } = await import("@/models/WorkoutTemplate");
  const { NutritionTemplate } = await import("@/models/NutritionTemplate");
  const { ClientProgram } = await import("@/models/ClientProgram");
  const { NutritionPlan } = await import("@/models/NutritionPlan");
  const { hashPassword } = await import("@/lib/auth/password");
  const { secureRandomString } = await import("@/lib/security/secure-random");
  const { createCoachAccount, getPrimaryCoachId } = await import("@/lib/services/coach-account");
  const { createClient } = await import("@/lib/services/clients");
  const { assignTemplateToClient } = await import("@/lib/services/programs");
  const { assignNutritionTemplateToClient } = await import("@/lib/services/nutrition-plans");

  await connectToDatabase();
  if (!(await getPrimaryCoachId())) {
    throw new Error("No primary coach yet — create the real coach first, or the demo coach would become primary.");
  }

  const coachPassword = secureRandomString(14);
  const clientPassword = secureRandomString(14);

  // ---- Demo coach ----
  let coach = await User.findOne({ username: COACH_USERNAME, role: "coach" });
  if (!coach) {
    const { coachId, isPrimary } = await createCoachAccount({
      name: "Google Play Review (Coach)",
      username: COACH_USERNAME,
      password: coachPassword,
    });
    if (isPrimary) throw new Error("Demo coach became primary — aborting.");
    coach = await User.findById(coachId);
  }
  if (!coach) throw new Error("Could not create the demo coach");
  coach.passwordHash = await hashPassword(coachPassword);
  coach.status = "active";
  coach.mustChangePassword = false;
  coach.sessionVersion = (coach.sessionVersion ?? 0) + 1;
  await coach.save();
  const coachId = String(coach._id);

  // ---- Demo client ----
  let client = await User.findOne({ username: CLIENT_USERNAME, role: "client" });
  if (!client) {
    const { clientId } = await createClient(coachId, {
      name: "Google Play Review (Client)",
      phone: CLIENT_PHONE,
      age: 28,
      gender: "male",
      height: 178,
      weight: 82,
      goal: "fat_loss",
      subscriptionMonths: 12,
    } as Parameters<typeof createClient>[1]);
    client = await User.findById(clientId);
  }
  if (!client?.clientProfile) throw new Error("Could not create the demo client");
  client.username = CLIENT_USERNAME;
  client.passwordHash = await hashPassword(clientPassword);
  client.status = "active";
  client.mustChangePassword = false;
  client.sessionVersion = (client.sessionVersion ?? 0) + 1;
  client.clientProfile.coach = new Types.ObjectId(coachId);
  client.clientProfile.active = true;
  client.clientProfile.signupStatus = "approved";
  client.clientProfile.subscriptionFreezeStatus = "active";
  client.clientProfile.subscriptionStartDate = new Date();
  client.clientProfile.subscriptionEndDate = new Date(Date.now() + 365 * 86_400_000);
  await client.save();
  const clientId = String(client._id);

  // ---- Content for every client screen ----
  const cid = new Types.ObjectId(clientId);
  if (!(await ClientProgram.exists({ client: cid, status: "active" }))) {
    const tpl = await WorkoutTemplate.findOne({ isSystemTemplate: true }).select("_id").lean();
    if (tpl) await assignTemplateToClient(coachId, String(tpl._id), clientId);
    else console.warn("! No system workout template found — assign a program to the demo client manually.");
  }
  if (!(await NutritionPlan.exists({ client: cid, status: "active" }))) {
    const tpl = await NutritionTemplate.findOne({ isSystemTemplate: true }).select("_id").lean();
    if (tpl) await assignNutritionTemplateToClient(coachId, String(tpl._id), clientId);
    else console.warn("! No system nutrition template found — assign a plan to the demo client manually.");
  }

  return {
    coach: { username: COACH_USERNAME, password: coachPassword },
    client: { username: CLIENT_USERNAME, password: clientPassword },
  };
}

// Run directly (not when imported by a test).
if (process.argv[1] && /play-review-accounts\.mts$/.test(process.argv[1])) {
  loadEnv();
  const mongoose = (await import("mongoose")).default;
  try {
    const res = await createReviewAccounts();
    console.log("\nGoogle Play review accounts are ready (paste into Play Console → App access):\n");
    console.log(`  Client  username: ${res.client.username}\n          password: ${res.client.password}`);
    console.log(`  Coach   username: ${res.coach.username}\n          password: ${res.coach.password}\n`);
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
