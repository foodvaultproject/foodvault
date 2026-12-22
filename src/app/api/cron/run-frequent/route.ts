import { NextRequest, NextResponse } from "next/server";
import { recordScheduledJobRun } from "@/lib/audit-service";
import { CRON_EMAIL_BATCH_LIMIT } from "@/lib/cron/constants";
import { processPartnerActivationReminderEmails } from "@/lib/email-templates/partner-activation-cron";
import { processPendingNotifications } from "@/lib/notification-service/engine";
import { approveExpiredCommissions } from "@/lib/store-integration/engine";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 30;

function authorizeCron(request: NextRequest) {
  const secret = process.env.CRON_SECRET ?? process.env.NOTIFICATION_CRON_SECRET ?? "";
  if (!secret) return false;
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

function hasQueuedWork(result: { count: number | null; error: { message: string } | null }) {
  if (result.error) return true;
  return (result.count ?? 0) > 0;
}

export async function POST(request: NextRequest) {
  if (!authorizeCron(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  let skipCommissions = false;
  let skipNotifications = false;
  let skipReminders = false;

  if (admin) {
    const now = new Date().toISOString();
    const [expiredCommissions, pendingNotifications, pendingPartners] = await Promise.all([
      admin
        .from("commission_records")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending")
        .lte("hold_expires_at", now),
      admin
        .from("affiliate_notification_events")
        .select("id", { count: "exact", head: true })
        .or("sent_at.is.null,email_status.eq.pending"),
      admin
        .from("partners")
        .select("id", { count: "exact", head: true })
        .eq("application_status_v2", "APPROVED")
        .eq("listing_status_v2", "PENDING")
        .neq("listing_model", "hospitality_venue")
        .not("approved_at", "is", null),
    ]);

    skipCommissions = !hasQueuedWork(expiredCommissions);
    skipNotifications = !hasQueuedWork(pendingNotifications);
    skipReminders = !hasQueuedWork(pendingPartners);

    if (skipCommissions && skipNotifications && skipReminders) {
      return NextResponse.json({ ok: true, skipped: true });
    }
  }

  try {
    const approved = skipCommissions ? 0 : await approveExpiredCommissions();
    if (!skipCommissions) {
      await recordScheduledJobRun({
        jobName: "approve_commissions",
        status: "success",
        result: { approved },
      });
    }

    const processed = skipNotifications
      ? 0
      : await processPendingNotifications(CRON_EMAIL_BATCH_LIMIT);
    if (!skipNotifications) {
      await recordScheduledJobRun({
        jobName: "process_notifications",
        status: "success",
        result: { processed },
      });
    }

    const partnerActivationReminders = skipReminders
      ? { reminder1: 0, reminder2: 0, reminder3: 0 }
      : await processPartnerActivationReminderEmails(CRON_EMAIL_BATCH_LIMIT);
    if (!skipReminders) {
      await recordScheduledJobRun({
        jobName: "process_partner_activation_reminders",
        status: "success",
        result: partnerActivationReminders,
      });
    }

    return NextResponse.json({
      ok: true,
      approved,
      processed,
      partnerActivationReminders,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Cron failed";
    await recordScheduledJobRun({
      jobName: "process_notifications",
      status: "failed",
      errorMessage: message,
    });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}
