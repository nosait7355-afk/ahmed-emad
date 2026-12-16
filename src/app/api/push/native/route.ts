import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Device } from "@/models/Device";
import { isSameOrigin } from "@/lib/security/request-context";
import { rateLimit, RATE_LIMITS } from "@/lib/security/rate-limit";
import { isLocale } from "@/lib/i18n/config";

/**
 * Android app push registration (FCM token).
 *
 * POST   — signed-in user registers / refreshes this phone's token. Ownership
 *          comes from the session only; re-registering the same token on a new
 *          login moves the device to the new user (upsert by token hash).
 * DELETE — retire a token on sign-out. Needs no session (it's already gone by
 *          then): holding the token is proof of owning the phone, and the only
 *          effect is that this phone stops receiving pushes.
 */
const tokenHash = (token: string) => createHash("sha256").update(`fcm:${token}`).digest("hex");

function validToken(token: unknown): token is string {
  return typeof token === "string" && token.length >= 20 && token.length <= 4096;
}

export async function POST(req: Request) {
  if (!(await isSameOrigin(req))) {
    return NextResponse.json({ ok: false, error: "FORBIDDEN" }, { status: 403 });
  }
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }
  const limit = rateLimit(RATE_LIMITS.pushSubscribe, session.user.id);
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let body: { token?: unknown; meta?: { appVersion?: string; os?: string; locale?: string } };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "BAD_REQUEST" }, { status: 400 });
  }
  if (!validToken(body.token)) {
    return NextResponse.json({ ok: false, error: "INVALID_TOKEN" }, { status: 400 });
  }

  const credentialHash = tokenHash(body.token);
  const locale = isLocale(body.meta?.locale) ? body.meta!.locale : undefined;
  await connectToDatabase();
  await Device.findOneAndUpdate(
    { credentialHash },
    {
      $set: {
        user: session.user.id,
        platform: "android",
        transport: "fcm",
        credentials: { token: body.token },
        credentialHash,
        appVersion: body.meta?.appVersion?.slice(0, 40),
        os: body.meta?.os?.slice(0, 40),
        ...(locale ? { locale } : {}),
        lastSeenAt: new Date(),
        disabledAt: null,
        failureCount: 0,
      },
    },
    { upsert: true, new: true },
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await isSameOrigin(req))) {
    return NextResponse.json({ ok: false, error: "FORBIDDEN" }, { status: 403 });
  }
  let body: { token?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "BAD_REQUEST" }, { status: 400 });
  }
  if (!validToken(body.token)) {
    return NextResponse.json({ ok: false, error: "INVALID_TOKEN" }, { status: 400 });
  }
  await connectToDatabase();
  await Device.updateOne(
    { credentialHash: tokenHash(body.token), transport: "fcm" },
    { $set: { disabledAt: new Date() } },
  );
  return NextResponse.json({ ok: true });
}
