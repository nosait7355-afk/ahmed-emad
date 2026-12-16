import type { Metadata } from "next";
import { isNativeAppRequest } from "@/lib/native-app";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const [inApp, params] = await Promise.all([isNativeAppRequest(), searchParams]);
  return <LoginForm inApp={inApp} accountDeleted={params.deleted === "1"} />;
}
