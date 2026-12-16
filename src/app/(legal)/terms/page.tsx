import type { Metadata } from "next";
import { getLocale } from "@/lib/i18n/server";
import { ContactLines, LegalPage, brandName, type Section } from "../legal-content";

export const metadata: Metadata = { title: "Terms of Use" };

export default async function TermsPage() {
  const locale = await getLocale();
  const name = brandName(locale);
  const ar = locale === "ar";

  const sections: Section[] = ar
    ? [
        {
          title: "الخدمة",
          body: <p>{name} خدمة تدريب ومتابعة أونلاين يقدمها مدرب بشري. التطبيق أداة للعملاء المشتركين لمتابعة برامجهم وخططهم والتواصل مع المدرب.</p>,
        },
        {
          title: "تنبيه صحي",
          body: (
            <>
              <p>المحتوى المقدّم (برامج التمارين، خطط التغذية، الفيديوهات) للإرشاد العام في اللياقة البدنية، وليس استشارة أو تشخيصًا أو علاجًا طبيًا.</p>
              <p>استشر طبيبًا قبل البدء في أي برنامج رياضي أو غذائي، خاصةً إن كان لديك حالة صحية أو إصابة أو حمل. توقف فورًا عن التمرين إذا شعرت بألم أو دوار أو ضيق في التنفس.</p>
            </>
          ),
        },
        {
          title: "حسابك",
          body: (
            <ul>
              <li>يجب أن يكون عمرك 13 عامًا فأكثر، ومن هم أقل من 18 عامًا يستخدمون الخدمة بموافقة ولي الأمر.</li>
              <li>أنت مسؤول عن سرية كلمة المرور وعن صحة البيانات التي تُدخلها.</li>
              <li>يحق لنا إيقاف أي حساب يسيء الاستخدام.</li>
            </ul>
          ),
        },
        {
          title: "الاشتراك",
          body: <p>يتم الاشتراك والدفع مباشرةً مع المدرب خارج التطبيق. لا تتم أي عملية شراء داخل التطبيق.</p>,
        },
        {
          title: "المحتوى",
          body: <p>البرامج والخطط والفيديوهات مخصصة لاستخدامك الشخصي فقط، ولا يجوز إعادة نشرها أو بيعها.</p>,
        },
        {
          title: "حذف الحساب",
          body: <p>يمكنك حذف حسابك نهائيًا في أي وقت من الملف الشخصي أو من صفحة حذف الحساب.</p>,
        },
        { title: "تواصل معنا", body: <ContactLines locale={locale} /> },
      ]
    : [
        {
          title: "The service",
          body: <p>{name} is an online coaching service provided by a human coach. The app is a tool for subscribed clients to follow their programs and plans and talk to their coach.</p>,
        },
        {
          title: "Health disclaimer",
          body: (
            <>
              <p>The content provided (workout programs, nutrition plans, videos) is general fitness guidance, not medical advice, diagnosis or treatment.</p>
              <p>Consult a doctor before starting any exercise or nutrition program, especially if you have a health condition, an injury or are pregnant. Stop exercising immediately if you feel pain, dizziness or shortness of breath.</p>
            </>
          ),
        },
        {
          title: "Your account",
          body: (
            <ul>
              <li>You must be 13 or older. If you’re under 18, you may use the service only with a parent’s or guardian’s consent.</li>
              <li>You’re responsible for keeping your password secret and for the accuracy of the data you enter.</li>
              <li>We may suspend accounts that misuse the service.</li>
            </ul>
          ),
        },
        {
          title: "Subscription",
          body: <p>Subscriptions and payments are arranged directly with the coach outside the app. No purchases are made inside the app.</p>,
        },
        {
          title: "Content",
          body: <p>Programs, plans and videos are for your personal use only and may not be republished or sold.</p>,
        },
        {
          title: "Account deletion",
          body: <p>You can permanently delete your account at any time from your profile or the account deletion page.</p>,
        },
        { title: "Contact us", body: <ContactLines locale={locale} /> },
      ];

  return <LegalPage locale={locale} title={ar ? "الشروط والأحكام" : "Terms of Use"} sections={sections} />;
}
