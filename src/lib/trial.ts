// Relative, not "@/": the tests load this through Node's type stripper.
import { estimateTurnout } from "./archive.ts";

/**
 * The ticketed trial Thursdays (2026-12-03): from 4 March 2027 two
 * Thursdays are sold on outside ticketing sites (TICKETS_URL in sessions.ts),
 * and after the second the organiser looks back at both side by side on
 * /admin/trial.
 *
 * Nothing here talks to a ticketing site. There is no integration: ticket
 * and refund counts are typed in by hand from each platform's dashboard. The
 * rest of the numbers are read from what the site already records on the day
 * (check-ins, the /admin/tag notes, the feedback form).
 *
 * Pure, so the rules are tested without a database. `getTrialRecords` and
 * `getTrialCounts` in db.ts read the rows.
 */

/** The two trial Thursdays, in order (2026-12-07: 18 and 25 February dropped). */
export const TRIAL_THURSDAYS = ["2027-03-04", "2027-03-11"] as const;

export function isTrialThursday(value: unknown): value is (typeof TRIAL_THURSDAYS)[number] {
  return typeof value === "string" && (TRIAL_THURSDAYS as readonly string[]).includes(value);
}

/**
 * Where tickets may be sold. "other" covers anything sold outside these
 * (a ticket handed over in person, a new platform) so the total is never
 * short just because a platform is missing from this list.
 */
export const TICKET_PLATFORMS = ["humanitix", "luma", "eventbrite", "other"] as const;
export type TicketPlatform = (typeof TICKET_PLATFORMS)[number];

export const PLATFORM_LABEL: Record<TicketPlatform, string> = {
  humanitix: "Humanitix",
  luma: "Luma",
  eventbrite: "Eventbrite",
  other: "其他",
};

/** A count typed in by hand. Null = not entered yet, which is not zero. */
type Typed = number | null;

/** What the organiser types in for one trial Thursday. */
export type TrialRecord = {
  session: string;
  /** Tickets sold, per platform. */
  tickets: Record<TicketPlatform, Typed>;
  /** Tickets refunded, all platforms together. */
  refunds: Typed;
  /** How many were in the room, counted by hand. */
  headcount: Typed;
  /**
   * Needs noted down after this morning, counted by hand and typed in here.
   */
  needsLogged: Typed;
  /** Free text: what was learned, or a link to the one-page review. */
  reviewNote: string | null;
  /** signup ids of the 志愿者 on the door / check-in this morning. */
  volunteerIds: string[];
};

export function emptyTrialRecord(session: string): TrialRecord {
  return {
    session,
    tickets: { humanitix: null, luma: null, eventbrite: null, other: null },
    refunds: null,
    headcount: null,
    needsLogged: null,
    reviewNote: null,
    volunteerIds: [],
  };
}

/** Counted from the site's own tables for one session (db.ts `getTrialCounts`). */
export type TrialCounts = {
  /** Rows in `checkins` for the session. */
  checkedIn: number;
  /** Checked in, and an industry is known: from /admin/tag or their signup. */
  saidIndustry: number;
  /** Lines the organiser wrote about someone for this morning on /admin/tag. */
  sessionNotes: number;
  /** Feedback forms handed in for the session. */
  feedback: number;
  /** Of those, how many ticked "have James look at my business". */
  wantsCall: number;
  /** Checked in, and had checked in to (or booked) an earlier session. */
  returning: number;
  /** Checked in, and signed up on the English form. */
  english: number;
};

export const MAX_COUNT = 9999;
export const MAX_REVIEW_NOTE = 2000;

/** A typed count: blank is null, anything else must be a whole number 0–9999. */
export function parseCount(value: unknown): Typed | undefined {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  if (text === "") return null;
  if (!/^\d{1,4}$/.test(text)) return undefined;
  const n = Number(text);
  return n <= MAX_COUNT ? n : undefined;
}

/**
 * Reads the /admin/trial form. Undefined when any field is malformed — the
 * route answers 400 rather than saving half a form. `volunteers` is every
 * ticked checkbox; only digit ids are kept.
 */
export function parseTrialForm(get: (name: string) => unknown, getAll: (name: string) => unknown[]): TrialRecord | undefined {
  const session = get("session");
  if (!isTrialThursday(session)) return undefined;
  const record = emptyTrialRecord(session);
  for (const platform of TICKET_PLATFORMS) {
    const count = parseCount(get(`tickets_${platform}`));
    if (count === undefined) return undefined;
    record.tickets[platform] = count;
  }
  for (const [field, name] of [["refunds", "refunds"], ["headcount", "headcount"], ["needsLogged", "needs_logged"]] as const) {
    const count = parseCount(get(name));
    if (count === undefined) return undefined;
    record[field] = count;
  }
  const note = get("review_note");
  if (note !== null && note !== undefined && typeof note !== "string") return undefined;
  const trimmed = typeof note === "string" ? note.trim().slice(0, MAX_REVIEW_NOTE) : "";
  record.reviewNote = trimmed || null;
  record.volunteerIds = [...new Set(getAll("volunteers").filter((id): id is string => typeof id === "string" && /^\d{1,18}$/.test(id)))];
  return record;
}

/** Sum of the platforms that have a number; null when none has been typed in. */
export function ticketsSold(tickets: Record<TicketPlatform, Typed>): Typed {
  const typed = TICKET_PLATFORMS.map((platform) => tickets[platform]).filter((n): n is number => n !== null);
  return typed.length === 0 ? null : typed.reduce((sum, n) => sum + n, 0);
}

/**
 * A ratio against a target: e.g. checked in ÷
 * in the room ≥ 50%. `met` is null when there is nothing to divide by.
 */
export type Check = { value: number; of: number | null; rate: number | null; target: number; met: boolean | null };

function ratio(value: number, of: number | null, target: number): Check {
  if (of === null || of <= 0) return { value, of, rate: null, target, met: null };
  const rate = value / of;
  return { value, of, rate, target, met: rate >= target };
}

export type TrialMetrics = {
  sold: Typed;
  refunds: Typed;
  /** Sold minus refunded; null until something is sold. */
  kept: Typed;
  /**
   * The base the rates are worked out against: the hand count when typed in,
   * otherwise the archive's estimate from tickets kept, otherwise check-ins.
   * `attendanceFrom` says which, so a guess is never read as a count.
   */
  attendance: number | null;
  attendanceFrom: "headcount" | "estimate" | "checkins" | null;
  /** About how many came, from tickets kept × the archive's show-up rate (archive.ts). */
  estimate: number | null;
  checkinRate: Check;
  industryRate: Check;
  /** Needs noted ≥ half of those in the room. */
  needsRate: Check;
  /** At least five feedback forms. */
  feedbackMet: boolean;
};

/** The targets each morning is read against. */
export const TARGETS = { checkin: 0.5, industry: 0.8, needs: 0.5, feedback: 5 } as const;

export function trialMetrics(record: TrialRecord, counts: TrialCounts): TrialMetrics {
  const sold = ticketsSold(record.tickets);
  const kept = sold === null ? null : Math.max(0, sold - (record.refunds ?? 0));
  const estimate = kept === null ? null : estimateTurnout(counts.checkedIn, kept);

  let attendance: number | null = null;
  let attendanceFrom: TrialMetrics["attendanceFrom"] = null;
  if (record.headcount !== null) {
    attendance = record.headcount;
    attendanceFrom = "headcount";
  } else if (estimate !== null) {
    attendance = estimate;
    attendanceFrom = "estimate";
  } else if (counts.checkedIn > 0) {
    attendance = counts.checkedIn;
    attendanceFrom = "checkins";
  }

  return {
    sold,
    refunds: record.refunds,
    kept,
    attendance,
    attendanceFrom,
    estimate,
    // Check-ins against themselves is always 100%: no rate until there is a
    // count or an estimate to hold them against.
    checkinRate: ratio(counts.checkedIn, attendanceFrom === "checkins" ? null : attendance, TARGETS.checkin),
    industryRate: ratio(counts.saidIndustry, attendance, TARGETS.industry),
    needsRate: ratio(record.needsLogged ?? 0, record.needsLogged === null ? null : attendance, TARGETS.needs),
    feedbackMet: counts.feedback >= TARGETS.feedback,
  };
}

/** "62%", or "—" when there is nothing to divide by. */
export function percent(rate: number | null): string {
  return rate === null ? "—" : `${Math.round(rate * 100)}%`;
}
