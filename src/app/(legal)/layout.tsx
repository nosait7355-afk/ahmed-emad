import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { LanguageSwitcher } from "@/components/brand/language-switcher";
import { ThemeToggle } from "@/components/brand/theme-toggle";

/** Public legal pages (privacy, terms, account deletion). Reachable in the Android app too. */
export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh bg-background">
      <header className="border-b border-border/70">
        <div className="container flex items-center justify-between py-4">
          <Link href="/" aria-label="Home"><Logo /></Link>
          <div className="flex items-center gap-1.5">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="container max-w-3xl py-10">{children}</main>
    </div>
  );
}
