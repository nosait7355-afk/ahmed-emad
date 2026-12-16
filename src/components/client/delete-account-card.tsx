"use client";

import { useState, useTransition } from "react";
import { signOut } from "next-auth/react";
import { Loader2, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useI18n } from "@/components/providers/i18n-provider";
import { deleteOwnAccountAction } from "@/lib/actions/client";

/** Permanent self-service account deletion (Google Play account-deletion policy). */
export function DeleteAccountCard() {
  const { locale } = useI18n();
  const L = (ar: string, en: string) => (locale === "ar" ? ar : en);
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const confirmWord = L("حذف", "DELETE");
  const canSubmit = password.length > 0 && confirmText.trim() === confirmWord && !pending;

  function submit() {
    setError(null);
    start(async () => {
      const res = await deleteOwnAccountAction(password);
      if (!res.ok) {
        setError(
          res.code === "WRONG_PASSWORD"
            ? L("كلمة المرور غير صحيحة", "Incorrect password")
            : L("تعذّر حذف الحساب، حاول مرة أخرى", "Couldn't delete the account, please try again"),
        );
        return;
      }
      await signOut({ redirectTo: "/login?deleted=1" });
    });
  }

  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-destructive">
          <Trash2 className="h-4 w-4" />
          {L("حذف الحساب", "Delete account")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {L(
            "سيتم حذف حسابك نهائيًا مع كل بياناتك: البرامج، خطط التغذية، سجل التمارين، القياسات، صور التقدم، الرسائل والإشعارات. لا يمكن التراجع عن هذا الإجراء، ولا يؤثر الحذف على أي مبالغ مدفوعة سابقًا.",
            "Your account and all its data will be permanently deleted: programs, nutrition plans, workout history, measurements, progress photos, messages and notifications. This can't be undone and doesn't affect past payments.",
          )}
        </p>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) {
              setPassword("");
              setConfirmText("");
              setError(null);
            }
          }}
        >
          <DialogTrigger asChild>
            <Button variant="destructive">
              <Trash2 className="h-4 w-4" />
              {L("حذف حسابي نهائيًا", "Permanently delete my account")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{L("تأكيد حذف الحساب", "Confirm account deletion")}</DialogTitle>
              <DialogDescription>
                {L(
                  "اكتب كلمة المرور الخاصة بك ثم اكتب كلمة «حذف» للتأكيد.",
                  "Enter your password, then type DELETE to confirm.",
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{L("كلمة المرور", "Password")}</Label>
                <Input type="password" dir="ltr" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>{L("اكتب «حذف»", "Type DELETE")}</Label>
                <Input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
            <DialogFooter>
              <Button variant="destructive" onClick={submit} disabled={!canSubmit}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                {L("حذف نهائي", "Delete permanently")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
