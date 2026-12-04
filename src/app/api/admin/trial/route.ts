import { NextResponse } from "next/server";
import { authorise } from "@/lib/staff";
import { saveTrialRecord, setSessionTheme } from "@/lib/db";
import { parseTrialForm } from "@/lib/trial";
import { bodyTooLarge, boundedRequest, tooMany } from "@/lib/rate-limit";
import { requestOrigin } from "@/lib/request-origin";
import { fromThisSite } from "@/lib/same-origin";

const MAX_BODY = 16 * 1024;

/** One line, as on /api/admin/theme. */
const MAX_THEME = 120;

export const dynamic = "force-dynamic";

/**
 * Saves one trial Thursday from /admin/trial (2026-12-04, trial.ts): the
 * theme, the ticket and refund counts typed in from each platform, the hand
 * count, the needs-noted count, the review note and who was on the door.
 * Organiser-only; a form post answered with a 303 back to that row.
 */
export async function POST(request: Request) {
  if (bodyTooLarge(request, MAX_BODY)) return new Response("Payload too large", { status: 413 });

  const limited = tooMany(request, "admin-action", 300);
  if (limited) return limited;

  const bounded = await boundedRequest(request, MAX_BODY);
  if (!bounded) return new Response("Payload too large", { status: 413 });
  // After the bounded read, so an oversize body is refused on size alone.
  if (!fromThisSite(request, await requestOrigin())) return new Response("Forbidden", { status: 403 });
  const form = await bounded.formData().catch(() => null);
  const key = form?.get("key");

  if (!(await authorise(request, "admin", typeof key === "string" ? key : null))) {
    return NextResponse.json({ error: "not_authorised" }, { status: 403 });
  }

  const record = form ? parseTrialForm((name) => form.get(name), (name) => form.getAll(name)) : undefined;
  const theme = form?.get("theme");
  if (!record || (theme !== null && theme !== undefined && typeof theme !== "string")) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  await saveTrialRecord(record);
  // Blank clears the theme, as on /admin. A form without the field leaves it alone.
  if (typeof theme === "string") await setSessionTheme(record.session, theme.replace(/\s+/g, " ").trim().slice(0, MAX_THEME));
  return NextResponse.redirect(new URL(`/admin/trial?saved=${record.session}#s-${record.session}`, await requestOrigin()), 303);
}
