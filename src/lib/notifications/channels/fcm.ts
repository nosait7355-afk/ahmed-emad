import { createSign } from "crypto";
import type { ChannelAdapter, DeliveryTarget, DeliveryOutcome, NotificationPayload } from "./types";

/**
 * Firebase Cloud Messaging (HTTP v1) transport — reaches the Android app.
 *
 * The only file that knows the FCM protocol. Authenticates with a Firebase
 * service account (env FIREBASE_SERVICE_ACCOUNT: the downloaded JSON, raw or
 * base64) by signing a short-lived JWT with Node's crypto, so no firebase-admin
 * dependency is needed.
 */

interface ServiceAccount {
  project_id: string;
  client_email: string;
  private_key: string;
}

let account: ServiceAccount | null | undefined;
function loadAccount(): ServiceAccount | null {
  if (account !== undefined) return account;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  account = null;
  if (!raw) return account;
  try {
    const json = raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
    const parsed = JSON.parse(json) as Partial<ServiceAccount>;
    if (parsed.project_id && parsed.client_email && parsed.private_key) {
      account = {
        project_id: parsed.project_id,
        client_email: parsed.client_email,
        // Env UIs often store the key with literal "\n" sequences.
        private_key: parsed.private_key.replace(/\\n/g, "\n"),
      };
    }
  } catch {
    console.error("[fcm] FIREBASE_SERVICE_ACCOUNT is not valid JSON");
  }
  return account;
}

export function isFcmConfigured(): boolean {
  return loadAccount() !== null;
}

const b64url = (input: string | Buffer) => Buffer.from(input).toString("base64url");

let cachedToken: { value: string; expiresAt: number } | null = null;
async function getAccessToken(sa: ServiceAccount): Promise<string> {
  if (cachedToken && cachedToken.expiresAt - 60_000 > Date.now()) return cachedToken.value;

  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: "https://www.googleapis.com/auth/firebase.messaging",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );
  const signature = createSign("RSA-SHA256").update(`${header}.${claims}`).sign(sa.private_key);
  const assertion = `${header}.${claims}.${b64url(signature)}`;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  if (!res.ok) throw new Error(`FCM auth failed (${res.status}): ${await res.text()}`);
  const json = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: json.access_token, expiresAt: Date.now() + json.expires_in * 1000 };
  return json.access_token;
}

export const fcmAdapter: ChannelAdapter = {
  channel: "fcm",
  mode: "async",

  async send(target: DeliveryTarget, payload: NotificationPayload): Promise<DeliveryOutcome> {
    const sa = loadAccount();
    if (!sa) return { status: "failed", error: "FCM not configured" };
    const token = target.credentials?.token;
    if (!token) return { status: "failed", error: "Missing FCM token", gone: true };

    // FCM data values must all be strings.
    const data: Record<string, string> = { ...(payload.data ?? {}) };
    if (payload.link) data.link = payload.link;

    try {
      const accessToken = await getAccessToken(sa);
      const res = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          message: {
            token,
            notification: { title: payload.title, ...(payload.body ? { body: payload.body } : {}) },
            data,
            android: { priority: "high", notification: { sound: "default" } },
          },
        }),
      });

      if (res.ok) {
        const json = (await res.json()) as { name?: string };
        return { status: "sent", providerMessageId: json.name };
      }
      const text = await res.text();
      // Uninstalled app / rotated token → permanently gone, retire the device.
      const gone = res.status === 404 || text.includes("UNREGISTERED") || text.includes("INVALID_ARGUMENT");
      if (res.status === 401) cachedToken = null;
      return { status: "failed", error: `FCM ${res.status}: ${text.slice(0, 300)}`, gone };
    } catch (err: unknown) {
      return { status: "failed", error: err instanceof Error ? err.message : String(err) };
    }
  },
};
