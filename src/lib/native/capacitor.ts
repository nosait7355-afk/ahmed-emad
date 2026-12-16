/**
 * Typed access to the Capacitor bridge the Android app injects into this site
 * (`window.Capacitor`). Client-only and dependency-free: in a normal browser
 * every helper here is a safe no-op, so the website is unaffected.
 *
 * Plugins installed in mobile/ (see mobile/package.json): App, PushNotifications,
 * LocalNotifications, Haptics. A plugin missing from an older APK resolves to
 * undefined, so callers must treat each one as optional.
 */

export type ListenerHandle = { remove: () => void | Promise<void> };
type Listen<E extends string, T> = (event: E, cb: (e: T) => void) => Promise<ListenerHandle> | ListenerHandle;

type PermissionState = "granted" | "denied" | "prompt" | "prompt-with-rationale";

export interface CapacitorPlugins {
  App?: {
    addListener: Listen<"backButton", { canGoBack: boolean }> & Listen<"appStateChange", { isActive: boolean }>;
    minimizeApp: () => Promise<void>;
    getInfo?: () => Promise<{ version: string; build: string }>;
  };
  PushNotifications?: {
    checkPermissions: () => Promise<{ receive: PermissionState }>;
    requestPermissions: () => Promise<{ receive: PermissionState }>;
    register: () => Promise<void>;
    addListener: Listen<"registration", { value: string }> &
      Listen<"registrationError", { error: string }> &
      Listen<"pushNotificationActionPerformed", { notification: { data?: Record<string, string> } }>;
  };
  LocalNotifications?: {
    checkPermissions: () => Promise<{ display: PermissionState }>;
    requestPermissions: () => Promise<{ display: PermissionState }>;
    schedule: (o: {
      notifications: { id: number; title: string; body?: string; schedule?: { at: Date; allowWhileIdle?: boolean } }[];
    }) => Promise<unknown>;
    cancel: (o: { notifications: { id: number }[] }) => Promise<void>;
  };
  Haptics?: {
    vibrate: (o?: { duration?: number }) => Promise<void>;
    notification: (o?: { type?: "SUCCESS" | "WARNING" | "ERROR" }) => Promise<void>;
  };
}

interface CapacitorBridge {
  isNativePlatform?: () => boolean;
  isPluginAvailable?: (name: string) => boolean;
  Plugins?: CapacitorPlugins;
}

function bridge(): CapacitorBridge | null {
  if (typeof window === "undefined") return null;
  const cap = (window as unknown as { Capacitor?: CapacitorBridge }).Capacitor;
  return cap?.isNativePlatform?.() ? cap : null;
}

export function isNativeApp(): boolean {
  return bridge() !== null;
}

/** A plugin from the native app, or undefined on the web / in an APK that lacks it. */
export function nativePlugin<K extends keyof CapacitorPlugins>(name: K): CapacitorPlugins[K] | undefined {
  const cap = bridge();
  if (!cap) return undefined;
  if (cap.isPluginAvailable && !cap.isPluginAvailable(name)) return undefined;
  return cap.Plugins?.[name];
}

/* ---- Rest timer: a system notification when rest ends, even with the screen off ---- */

const REST_NOTIFICATION_ID = 4101;

export async function scheduleRestEndNotification(seconds: number, title: string, body: string): Promise<void> {
  const ln = nativePlugin("LocalNotifications");
  if (!ln || seconds <= 0) return;
  try {
    let { display } = await ln.checkPermissions();
    if (display !== "granted" && display !== "denied") ({ display } = await ln.requestPermissions());
    if (display !== "granted") return;
    await ln.cancel({ notifications: [{ id: REST_NOTIFICATION_ID }] });
    await ln.schedule({
      notifications: [
        { id: REST_NOTIFICATION_ID, title, body, schedule: { at: new Date(Date.now() + seconds * 1000), allowWhileIdle: true } },
      ],
    });
  } catch {
    /* best effort — the on-screen timer still works */
  }
}

export async function cancelRestEndNotification(): Promise<void> {
  const ln = nativePlugin("LocalNotifications");
  if (!ln) return;
  try {
    await ln.cancel({ notifications: [{ id: REST_NOTIFICATION_ID }] });
  } catch {
    /* ignore */
  }
}

/** Short buzz (e.g. rest over). Falls back to the Web Vibration API in browsers that have it. */
export function vibrate(kind: "success" | "tap" = "success"): void {
  const haptics = nativePlugin("Haptics");
  if (haptics) {
    void (kind === "success" ? haptics.notification({ type: "SUCCESS" }) : haptics.vibrate({ duration: 60 })).catch(() => {});
    return;
  }
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(kind === "success" ? [120, 80, 120] : 60);
}
