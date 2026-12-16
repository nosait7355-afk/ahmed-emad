"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { nativePlugin, isNativeApp, type ListenerHandle } from "@/lib/native/capacitor";

/**
 * Glue for the Android app (Capacitor loads this site in a WebView and injects
 * `window.Capacitor`). No npm dependency: plugins are reached through the
 * injected bridge, so the website itself is unaffected and this is a no-op in
 * a normal browser.
 *
 *  - Android back button: history back, or minimize from a top-level screen.
 *  - Push (FCM): once signed in, ask for permission, register the token with
 *    /api/push/native, and open the notification's link when it's tapped. On
 *    the login screen (signed out) the token is retired so the phone stops
 *    receiving the previous user's notifications.
 */
const TOKEN_KEY = "native-push-token";
const SIGNED_IN_PREFIXES = ["/client", "/coach", "/admin"];

async function postToken(method: "POST" | "DELETE", token: string): Promise<boolean> {
  try {
    const res = await fetch("/api/push/native", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        meta: { locale: document.documentElement.lang || undefined, os: "android" },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function NativeAppBridge() {
  const router = useRouter();
  const pathname = usePathname();

  // One-time native wiring: back button + push listeners.
  useEffect(() => {
    if (!isNativeApp()) return;
    document.documentElement.classList.add("native-app");
    const handles: Promise<ListenerHandle | undefined>[] = [];

    const app = nativePlugin("App");
    if (app) {
      handles.push(
        Promise.resolve(
          app.addListener("backButton", ({ canGoBack }) => {
            if (canGoBack && window.history.length > 1) window.history.back();
            else void app.minimizeApp();
          }),
        ),
      );
    }

    const push = nativePlugin("PushNotifications");
    if (push) {
      handles.push(
        Promise.resolve(
          push.addListener("registration", ({ value }) => {
            void postToken("POST", value).then((ok) => {
              if (ok) localStorage.setItem(TOKEN_KEY, value);
            });
          }),
        ),
        Promise.resolve(
          push.addListener("pushNotificationActionPerformed", ({ notification }) => {
            const link = notification.data?.link;
            // Same-site paths only; anything else just opens the app.
            if (link && link.startsWith("/") && !link.startsWith("//")) router.push(link);
          }),
        ),
      );
    }

    return () => {
      for (const h of handles) void h.then((x) => x?.remove());
    };
  }, [router]);

  // Register while signed in; retire the token once back on the login screen.
  useEffect(() => {
    if (!isNativeApp() || !pathname) return;
    const push = nativePlugin("PushNotifications");
    if (!push) return;

    const signedIn = SIGNED_IN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
    if (signedIn) {
      if (sessionStorage.getItem("native-push-registered")) return;
      sessionStorage.setItem("native-push-registered", "1");
      void (async () => {
        try {
          let { receive } = await push.checkPermissions();
          if (receive !== "granted" && receive !== "denied") ({ receive } = await push.requestPermissions());
          if (receive === "granted") await push.register(); // → "registration" listener posts the token
        } catch {
          /* no google-services.json in this build, or the user declined */
        }
      })();
    } else if (pathname === "/login") {
      sessionStorage.removeItem("native-push-registered");
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) {
        void postToken("DELETE", token).then((ok) => {
          if (ok) localStorage.removeItem(TOKEN_KEY);
        });
      }
    }
  }, [pathname]);

  return null;
}
