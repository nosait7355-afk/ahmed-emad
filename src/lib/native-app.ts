import "server-only";
import { headers } from "next/headers";

/** Appended to the WebView user agent by the Android app (mobile/capacitor.config.json). */
export const APP_USER_AGENT = "AhmedEmadApp/";

/**
 * True when the request comes from the Android app. Used to hide anything
 * payment-related inside the app (Google Play Payments policy): clients
 * subscribe and pay with the coach outside the app.
 */
export async function isNativeAppRequest(): Promise<boolean> {
  const ua = (await headers()).get("user-agent") ?? "";
  return ua.includes(APP_USER_AGENT);
}
