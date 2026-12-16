import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/User";
import { ClientProgram } from "@/models/ClientProgram";
import { NutritionPlan } from "@/models/NutritionPlan";
import { NutritionImagePlan } from "@/models/NutritionImagePlan";
import { WorkoutLog } from "@/models/WorkoutLog";
import { WorkoutReport } from "@/models/WorkoutReport";
import { ProgressEntry } from "@/models/ProgressEntry";
import { CheckinResponse } from "@/models/Checkin";
import { Conversation, Message } from "@/models/Message";
import { MealLog } from "@/models/MealLog";
import { ClientRequest } from "@/models/ClientRequest";
import { SubscriptionFreezeHistory } from "@/models/SubscriptionFreezeHistory";
import { PasswordResetLog } from "@/models/PasswordResetLog";
import { Notification } from "@/models/Notification";
import { NotificationDelivery } from "@/models/NotificationDelivery";
import { NotificationPreference } from "@/models/NotificationPreference";
import { Device } from "@/models/Device";

type WithPublicId = { publicId?: string | null } | null | undefined;

/**
 * Permanently removes a client account and every record tied to it: programs,
 * plans, logs, progress photos, messages, notifications and push devices.
 * Uploaded media (progress photos, chat attachments, image nutrition plans)
 * is destroyed on Cloudinary on a best-effort basis.
 *
 * Required by Google Play's account-deletion policy, and also used when a
 * coach deletes a client or rejects a sign-up, so both paths leave nothing
 * behind. Callers are responsible for authorization.
 */
export async function purgeClientAccount(clientId: string): Promise<boolean> {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(clientId)) return false;
  const cid = new Types.ObjectId(clientId);

  const user = await User.findOne({ _id: cid, role: "client" }).select("avatar clientProfile.coach").lean();
  if (!user) return false;

  const conversations = await Conversation.find({ client: cid }).select("_id").lean();
  const convoIds = conversations.map((c) => c._id);

  // Collect media before the rows that reference it are gone.
  const [progress, messages, imagePlans] = await Promise.all([
    ProgressEntry.find({ client: cid }).select("photos").lean(),
    Message.find({ conversation: { $in: convoIds } }).select("attachments").lean(),
    NutritionImagePlan.find({ client: cid }).select("images").lean(),
  ]);
  const publicIds: (string | undefined | null)[] = [(user.avatar as WithPublicId)?.publicId];
  for (const p of progress) {
    const photos = (p as { photos?: Record<string, WithPublicId> }).photos ?? {};
    for (const photo of Object.values(photos)) publicIds.push(photo?.publicId);
  }
  for (const m of messages) for (const a of m.attachments ?? []) publicIds.push(a.publicId);
  for (const plan of imagePlans) {
    for (const img of (plan as { images?: WithPublicId[] }).images ?? []) publicIds.push(img?.publicId);
  }

  await Promise.all([
    ClientProgram.deleteMany({ client: cid }),
    NutritionPlan.deleteMany({ client: cid }),
    NutritionImagePlan.deleteMany({ client: cid }),
    WorkoutLog.deleteMany({ client: cid }),
    WorkoutReport.deleteMany({ client: cid }),
    ProgressEntry.deleteMany({ client: cid }),
    CheckinResponse.deleteMany({ client: cid }),
    MealLog.deleteMany({ client: cid }),
    ClientRequest.deleteMany({ client: cid }),
    SubscriptionFreezeHistory.deleteMany({ client: cid }),
    PasswordResetLog.deleteMany({ client: cid }),
    Message.deleteMany({ conversation: { $in: convoIds } }),
    Conversation.deleteMany({ client: cid }),
    Notification.deleteMany({ recipient: cid }),
    NotificationDelivery.deleteMany({ user: cid }),
    NotificationPreference.deleteMany({ user: cid }),
    Device.deleteMany({ user: cid }),
  ]);
  await User.deleteOne({ _id: cid });

  const coachId = (user.clientProfile as { coach?: Types.ObjectId } | undefined)?.coach;
  // Loaded lazily: it is a server-only module, and this keeps scripts that
  // import the clients service (seeds, tests) runnable outside Next.js.
  const { destroyCloudinaryAssets } = await import("@/lib/media/cloudinary-destroy");
  await destroyCloudinaryAssets(publicIds, {
    action: "purgeClientAccount",
    coachId: coachId ? String(coachId) : undefined,
  });
  return true;
}
