import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getLocale } from "@/lib/i18n/server";
import { DeleteAccountCard } from "@/components/client/delete-account-card";
import { ContactLines, LegalPage, brandName, type Section } from "../legal-content";

export const metadata: Metadata = { title: "Delete account" };
export const dynamic = "force-dynamic";

/**
 * Public account-deletion page — the URL Google Play asks for in the Data
 * safety form. A signed-in client can delete right here; everyone else gets
 * the steps and a contact to request it.
 */
export default async function DeleteAccountPage() {
  const [locale, session] = await Promise.all([getLocale(), auth()]);
  const ar = locale === "ar";
  const name = brandName(locale);
  const isClient = session?.user?.role === "client";

  const sections: Section[] = [
    {
      title: ar ? "طريقة حذف الحساب" : "How to delete your account",
      body: (
        <ol className="list-decimal space-y-1 ps-5">
          <li>{ar ? "سجّل الدخول إلى التطبيق أو الموقع." : "Sign in to the app or website."}</li>
          <li>{ar ? "افتح «الملف الشخصي»." : "Open “Profile”."}</li>
          <li>{ar ? "اضغط «حذف حسابي نهائيًا» ثم أكّد بكلمة المرور." : "Tap “Permanently delete my account” and confirm with your password."}</li>
        </ol>
      ),
    },
    {
      title: ar ? "لا تستطيع تسجيل الدخول؟" : "Can't sign in?",
      body: (
        <>
          <p>
            {ar
              ? "راسلنا من رقم الهاتف المسجّل في حسابك واطلب حذف الحساب، وسيتم حذفه خلال 7 أيام بحد أقصى."
              : "Message us from the phone number registered on your account and ask for deletion; it will be deleted within 7 days at most."}
          </p>
          <ContactLines locale={locale} />
        </>
      ),
    },
    {
      title: ar ? "ما الذي يُحذف" : "What gets deleted",
      body: (
        <>
          <p>
            {ar
              ? "يُحذف نهائيًا: بيانات الحساب، القياسات، صور التقدم، سجل التمارين والوجبات، البرامج وخطط التغذية، الرسائل والمرفقات، والإشعارات."
              : "Permanently deleted: account details, measurements, progress photos, workout and meal logs, programs and nutrition plans, messages and attachments, and notifications."}
          </p>
          <p>
            {ar
              ? "قد تبقى نسخ احتياطية مؤقتة لمدة لا تتجاوز 30 يومًا ثم تُمسح تلقائيًا. "
              : "Temporary backups may persist for up to 30 days and are then erased automatically. "}
            <Link className="text-primary hover:underline" href="/privacy">{ar ? "سياسة الخصوصية" : "Privacy policy"}</Link>
          </p>
        </>
      ),
    },
  ];

  return (
    <div className="space-y-10">
      {isClient && <DeleteAccountCard />}
      <LegalPage
        locale={locale}
        title={ar ? `حذف حساب ${name}` : `Delete your ${name} account`}
        sections={sections}
      />
    </div>
  );
}
