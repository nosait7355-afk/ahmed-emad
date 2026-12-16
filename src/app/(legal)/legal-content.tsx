import Link from "next/link";
import { CONTACT } from "@/config/site-content";
import { BRAND } from "@/config/brand";
import type { Locale } from "@/lib/constants";

/** Last time the legal texts below were changed. Bump on every edit. */
export const LEGAL_UPDATED_AT = "2026-12-16";

export type Section = { title: string; body: React.ReactNode };

export function LegalPage({ title, intro, sections, locale }: { title: string; intro?: React.ReactNode; sections: Section[]; locale: Locale }) {
  return (
    <article className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="text-sm text-muted-foreground">
          {locale === "ar" ? "آخر تحديث:" : "Last updated:"} <span dir="ltr">{LEGAL_UPDATED_AT}</span>
        </p>
        {intro && <div className="leading-relaxed text-muted-foreground">{intro}</div>}
      </header>
      {sections.map((s) => (
        <section key={s.title} className="space-y-3">
          <h2 className="text-xl font-semibold">{s.title}</h2>
          <div className="space-y-3 leading-relaxed text-muted-foreground [&_li]:ms-5 [&_li]:list-disc">{s.body}</div>
        </section>
      ))}
      <LegalLinks locale={locale} />
    </article>
  );
}

export function ContactLines({ locale }: { locale: Locale }) {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
  return (
    <ul>
      <li>
        {locale === "ar" ? "واتساب / هاتف: " : "WhatsApp / phone: "}
        <a className="text-primary hover:underline" href={`https://wa.me/${CONTACT.whatsapp}`} dir="ltr">+{CONTACT.whatsapp}</a>
      </li>
      {email && (
        <li>
          {locale === "ar" ? "البريد الإلكتروني: " : "Email: "}
          <a className="text-primary hover:underline" href={`mailto:${email}`} dir="ltr">{email}</a>
        </li>
      )}
    </ul>
  );
}

export function LegalLinks({ locale }: { locale: Locale }) {
  const L = (ar: string, en: string) => (locale === "ar" ? ar : en);
  return (
    <nav className="flex flex-wrap gap-4 border-t border-border/70 pt-6 text-sm">
      <Link className="text-primary hover:underline" href="/privacy">{L("سياسة الخصوصية", "Privacy policy")}</Link>
      <Link className="text-primary hover:underline" href="/terms">{L("الشروط والأحكام", "Terms of use")}</Link>
      <Link className="text-primary hover:underline" href="/delete-account">{L("حذف الحساب", "Delete account")}</Link>
    </nav>
  );
}

export const brandName = (locale: Locale) => (locale === "ar" ? BRAND.nameAr : BRAND.name);
