"use client";

import Link from "next/link";
import { useI18n } from "@/components/providers/i18n-provider";

/** Small footer note on client screens: fitness guidance, not medical advice. */
export function HealthDisclaimer() {
  const { locale } = useI18n();
  const ar = locale === "ar";
  return (
    <p className="mx-auto mt-10 max-w-2xl pb-4 text-center text-[11px] leading-relaxed text-muted-foreground/80">
      {ar
        ? "البرامج وخطط التغذية إرشادات لياقة عامة وليست استشارة طبية. استشر طبيبك قبل البدء، وتوقف عن التمرين فورًا إذا شعرت بألم أو دوار. "
        : "Programs and nutrition plans are general fitness guidance, not medical advice. Consult your doctor before starting, and stop exercising immediately if you feel pain or dizziness. "}
      <Link href="/terms" className="underline hover:text-foreground">
        {ar ? "الشروط" : "Terms"}
      </Link>
      {" · "}
      <Link href="/privacy" className="underline hover:text-foreground">
        {ar ? "الخصوصية" : "Privacy"}
      </Link>
    </p>
  );
}
