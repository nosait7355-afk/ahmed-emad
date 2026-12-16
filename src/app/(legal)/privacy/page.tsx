import type { Metadata } from "next";
import Link from "next/link";
import { getLocale } from "@/lib/i18n/server";
import { ContactLines, LegalPage, brandName, type Section } from "../legal-content";

export const metadata: Metadata = { title: "Privacy Policy" };

export default async function PrivacyPage() {
  const locale = await getLocale();
  const name = brandName(locale);
  const ar = locale === "ar";

  const sections: Section[] = ar
    ? [
        {
          title: "البيانات التي نجمعها",
          body: (
            <ul>
              <li>بيانات الحساب: الاسم، اسم المستخدم، رقم الهاتف، البريد الإلكتروني (إن وُجد)، وكلمة المرور (محفوظة مشفّرة فقط).</li>
              <li>بيانات صحية ولياقة بدنية: العمر، النوع، الطول، الوزن، القياسات، الهدف، إجابات المتابعة الدورية، سجل التمارين والوجبات.</li>
              <li>صور التقدم والمرفقات التي ترفعها بنفسك في المتابعة أو الرسائل.</li>
              <li>الرسائل المتبادلة بينك وبين المدرب.</li>
              <li>بيانات تقنية: معرّف الجهاز لإرسال الإشعارات، وسجلات أخطاء فنية لإصلاح المشاكل.</li>
            </ul>
          ),
        },
        {
          title: "كيف نستخدم بياناتك",
          body: (
            <ul>
              <li>تقديم خدمة التدريب: إعداد برامج التمارين وخطط التغذية ومتابعة تقدمك.</li>
              <li>التواصل معك وإرسال الإشعارات (يمكنك التحكم فيها من صفحة الملف الشخصي).</li>
              <li>حماية الحساب ومنع إساءة الاستخدام وإصلاح الأعطال.</li>
            </ul>
          ),
        },
        {
          title: "من يمكنه رؤية بياناتك",
          body: (
            <>
              <p>بياناتك يراها مدربك وفريقه المصرّح لهم فقط. لا نبيع بياناتك ولا نستخدمها في الإعلانات.</p>
              <p>نستعين بمزوّدي خدمات يعالجون البيانات نيابةً عنا فقط:</p>
              <ul>
                <li>استضافة التطبيق وقاعدة البيانات.</li>
                <li>Cloudinary لتخزين الصور والمرفقات.</li>
                <li>Google (Firebase) لإرسال الإشعارات.</li>
                <li>Google Gemini: عند استخدام المدرب لأداة اقتراح خطط التغذية، يُرسَل ما يلزم لإعداد الخطة فقط (مثل السعرات والعناصر الغذائية المستهدفة)، ويراجع المدرب الناتج قبل إرساله لك.</li>
              </ul>
            </>
          ),
        },
        {
          title: "الأمان",
          body: <p>تُنقل البيانات عبر اتصال مشفّر (HTTPS)، وتُحفظ كلمات المرور مشفّرة، ويقتصر الوصول على الحسابات المصرّح لها.</p>,
        },
        {
          title: "الاحتفاظ بالبيانات وحذفها",
          body: (
            <p>
              نحتفظ ببياناتك طالما حسابك قائم. يمكنك حذف حسابك وكل بياناته نهائيًا في أي وقت من داخل التطبيق
              (الملف الشخصي ← حذف الحساب) أو من صفحة <Link className="text-primary hover:underline" href="/delete-account">حذف الحساب</Link>.
              يتم الحذف فورًا، وقد تبقى نسخ احتياطية مؤقتة لمدة لا تتجاوز 30 يومًا قبل أن تُمسح تلقائيًا.
            </p>
          ),
        },
        {
          title: "الأطفال",
          body: <p>الخدمة موجهة لمن هم 13 عامًا فأكثر. من هم بين 13 و18 عامًا يستخدمون الخدمة بموافقة ولي الأمر. لا نجمع عن قصد بيانات من هم أصغر من 13 عامًا، وإذا علمنا بوجود حساب لطفل أصغر من ذلك نحذفه.</p>,
        },
        {
          title: "التغييرات على هذه السياسة",
          body: <p>قد نحدّث هذه السياسة، وسيظهر تاريخ آخر تحديث أعلى الصفحة.</p>,
        },
        { title: "تواصل معنا", body: <ContactLines locale={locale} /> },
      ]
    : [
        {
          title: "Data we collect",
          body: (
            <ul>
              <li>Account data: name, username, phone number, email (if provided) and password (stored hashed only).</li>
              <li>Health and fitness data: age, gender, height, weight, body measurements, goal, check-in answers, workout and meal logs.</li>
              <li>Progress photos and attachments you upload in check-ins or messages.</li>
              <li>Messages between you and your coach.</li>
              <li>Technical data: a device token for push notifications and technical error logs used to fix issues.</li>
            </ul>
          ),
        },
        {
          title: "How we use it",
          body: (
            <ul>
              <li>To provide coaching: build workout programs and nutrition plans and track your progress.</li>
              <li>To communicate with you and send notifications (you can control these from your profile).</li>
              <li>To secure accounts, prevent abuse and fix bugs.</li>
            </ul>
          ),
        },
        {
          title: "Who can see your data",
          body: (
            <>
              <p>Only your coach and their authorized team can see your data. We don’t sell your data or use it for advertising.</p>
              <p>We use service providers that process data on our behalf only:</p>
              <ul>
                <li>App and database hosting.</li>
                <li>Cloudinary for storing photos and attachments.</li>
                <li>Google (Firebase) for push notifications.</li>
                <li>Google Gemini: when your coach uses the nutrition-suggestion tool, only what’s needed to build the plan is sent (such as calorie and macro targets), and the coach reviews the result before sending it to you.</li>
              </ul>
            </>
          ),
        },
        {
          title: "Security",
          body: <p>Data is sent over an encrypted connection (HTTPS), passwords are stored hashed, and access is limited to authorized accounts.</p>,
        },
        {
          title: "Retention and deletion",
          body: (
            <p>
              We keep your data while your account exists. You can permanently delete your account and all its data at any time in the app
              (Profile → Delete account) or on the <Link className="text-primary hover:underline" href="/delete-account">account deletion page</Link>.
              Deletion is immediate; temporary backups may persist for up to 30 days before they are erased automatically.
            </p>
          ),
        },
        {
          title: "Children",
          body: <p>The service is intended for people aged 13 and over. Users between 13 and 18 use the service with a parent’s or guardian’s consent. We don’t knowingly collect data from children under 13, and we delete any such account we become aware of.</p>,
        },
        {
          title: "Changes to this policy",
          body: <p>We may update this policy; the last-updated date at the top will change.</p>,
        },
        { title: "Contact us", body: <ContactLines locale={locale} /> },
      ];

  return (
    <LegalPage
      locale={locale}
      title={ar ? "سياسة الخصوصية" : "Privacy Policy"}
      intro={
        ar
          ? `توضح هذه السياسة كيف يجمع تطبيق وموقع ${name} بياناتك ويستخدمها ويحميها.`
          : `This policy explains how the ${name} app and website collect, use and protect your data.`
      }
      sections={sections}
    />
  );
}
