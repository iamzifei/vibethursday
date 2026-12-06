// Relative, not "@/": these are loaded by the tests through Node's type
// stripper, which does not read tsconfig's path aliases.
import type { Lang } from "./content.ts";

/**
 * Session date helpers.
 *
 * Every date shown on this site is a Sydney date. The app is hosted in
 * Singapore, so we must never read the server clock's local calendar day —
 * the two time zones differ by 2-3 hours and would disagree about which day
 * "today" is for part of every day. All calculations therefore go through
 * Intl with an explicit Australia/Sydney time zone.
 */

const SYDNEY = "Australia/Sydney";

/** Thursday, in JavaScript's 0=Sunday day-of-week numbering. */
const THURSDAY = 4;

/**
 * Returns today's Sydney calendar date, expressed as a UTC-midnight Date.
 *
 * Anchoring on UTC midnight lets us do plain day arithmetic afterwards without
 * daylight-saving shifts (Sydney observes DST) moving a date across a boundary.
 */
export function sydneyToday(): Date {
  // en-CA formats as YYYY-MM-DD, which is what we want to parse back.
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SYDNEY,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const [year, month, day] = parts.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * The date of the first session that actually runs.
 *
 * Without this the form would happily take a signup for the Thursday that
 * happens to be next on the calendar, including ones before the meetup has
 * launched. Set FIRST_SESSION_DATE (YYYY-MM-DD) to move it; the fallback is
 * the planned launch date.
 */
const FIRST_SESSION = process.env.FIRST_SESSION_DATE || "2026-08-06";

/** The launch date, for anything that describes the series as a whole. */
export const FIRST_SESSION_DATE = FIRST_SESSION;

/** Sydney hour of day, 0-23. */
export function sydneyHour(): number {
  return Number(new Intl.DateTimeFormat("en-GB", {
    timeZone: SYDNEY,
    hour: "2-digit",
    hour12: false,
  }).format(new Date()));
}

/**
 * Doors and the session proper are both at 10:30 (the venue opens then);
 * either way it is over by 12:00, which is all this constant needs to know.
 *
 * Keep this in step with the times in `content.ts` — people may stay on
 * afterwards, and usually do, but that is not part of the session anyone signs
 * up for.
 */
const SESSION_END_HOUR = 12;

/**
 * The next `count` Thursdays that are being run, as ISO date strings.
 *
 * If today is Thursday, today is included — someone finding the site on a
 * Thursday morning should be able to sign up for that afternoon. Thursdays
 * earlier than FIRST_SESSION are skipped rather than offered.
 */
export function nextThursdays(count = 6): string[] {
  return thursdaysFrom(sydneyToday().toISOString().slice(0, 10), sydneyHour(), count);
}

/**
 * Thursdays that are not held. Paused from 15 December 2026 to 3 March
 * 2027 (James 2026-12-03, extended 2026-12-07): the last Thursday of 2026 is 10 December. Add a date here to take a
 * Thursday off the calendar everywhere at once (signup, /go, the bot, the
 * sitemap).
 */
export const SKIPPED_THURSDAYS: readonly string[] = ["2026-12-17", "2026-12-24", "2026-12-31", "2027-01-07", "2027-01-14", "2027-01-21", "2027-01-28", "2027-02-04", "2027-02-11", "2027-02-18", "2027-02-25"];

/** Where tickets for the sessions from 4 March 2027 are sold. An email address is enough to buy one. */
export const TICKETS_URL = "https://events.humanitix.com/vibe-thursday-ai-coffee-chat-sydney";

/**
 * The ticket price for the Thursdays from 2027-03-04, as shown next to the
 * ticket button (James 2026-12-03: A$39, includes a drink and a snack). The
 * ticketing site is what charges; this is only the label, kept in one place
 * so a price change is one edit.
 */
export const TICKET_PRICE_LABEL = "A$39";

/**
 * The last Thursday the public site offers, or null for no limit. From
 * 4 March 2027 Thursdays are ticketed and booked at TICKETS_URL (James
 * 2026-12-03), so the free sign-up here offers nothing after this date.
 */
export const LAST_OPEN_THURSDAY: string | null = "2026-12-10";

/**
 * The Thursdays the public site may show and take signups for: `nextThursdays`
 * up to LAST_OPEN_THURSDAY. Can be empty, so callers must handle no next
 * session. `nextThursdays` itself always has an answer and is for the desk,
 * the admin pages and looking back.
 */
export function openThursdays(count = 6): string[] {
  return publicThursdays(nextThursdays(count));
}

/** `openThursdays`, pure in the dates so the tests can stand on any day. */
export function publicThursdays(dates: readonly string[], last: string | null = LAST_OPEN_THURSDAY): string[] {
  return dates.filter((date) => last === null || date <= last);
}

/**
 * The last Thursday that was actually held before `date` (YYYY-MM-DD),
 * stepping back over SKIPPED_THURSDAYS. Over the break the last session
 * is 10 December, not a skipped week (review 2026-11-19).
 */
export function previousHeldThursday(date: string): string {
  const at = new Date(`${date}T00:00:00Z`);
  // Bounded: a run of skipped weeks longer than a year is a typo, not a plan.
  for (let i = 0; i < 52; i += 1) {
    at.setUTCDate(at.getUTCDate() - 7);
    const iso = at.toISOString().slice(0, 10);
    if (!SKIPPED_THURSDAYS.includes(iso)) return iso;
  }
  return at.toISOString().slice(0, 10);
}

/**
 * `nextThursdays`, pure in (today, hour) so the tests can stand on any day.
 * `today` is a Sydney date, YYYY-MM-DD.
 */
export function thursdaysFrom(todayIso: string, hour: number, count = 6): string[] {
  const today = new Date(`${todayIso}T00:00:00Z`);
  let daysUntilThursday = (THURSDAY - today.getUTCDay() + 7) % 7;

  // On a Thursday afternoon the session has already happened, so offering it
  // would take signups for something that is over. Roll to next week instead.
  if (daysUntilThursday === 0 && hour >= SESSION_END_HOUR) {
    daysUntilThursday = 7;
  }

  const upcoming: string[] = [];

  // Walk forward a week at a time until `count` runnable sessions are found.
  // The cap is a backstop against an accidentally far-future FIRST_SESSION
  // turning this into an unbounded loop.
  for (let week = 0; week < count + 104 && upcoming.length < count; week += 1) {
    const session = new Date(today);
    session.setUTCDate(today.getUTCDate() + daysUntilThursday + week * 7);

    const iso = session.toISOString().slice(0, 10);
    if (iso >= FIRST_SESSION && !SKIPPED_THURSDAYS.includes(iso)) upcoming.push(iso);
  }

  return upcoming;
}

/**
 * Sessions that are not the weekly Thursday — Build Tuesday so far.
 *
 * Decided 2026-10-04: Thursday has outgrown a single room, so people who
 * build things get a second morning of their own: a small closed room, laptops
 * open, looking at each other's work rather than a stage. It exists to take
 * some of Thursday's crowd, not to add to it.
 *
 * A list in code rather than a table: there is one of these so far, each is
 * booked by hand, and a row in the database would need every page that reads
 * sessions to learn a new shape. Add an entry here when the next room is
 * booked. Where and when it is, in words, lives in `copy.tuesday`.
 *
 * ⚠️ Never on a Thursday. Every per-date table on the site (headcounts,
 * check-ins, the waitlist) is keyed on the date alone, so a special session on
 * a Thursday would be counted together with that week's meetup.
 */
export type SpecialSession = {
  /** Sydney date, YYYY-MM-DD. */
  date: string;
  kind: "tuesday";
  /** Sydney hour the session ends; after it the date is no longer offered. */
  endHour: number;
  /** Signups taken before the waitlist starts. The room seats about fifteen. */
  cap: number;
  /**
   * The fee in Australian dollars, before GST; members of the year-long
   * membership come free (James 2026-10-14, tuesday-fee.ts). Absent = free,
   * as the first two Tuesdays were.
   */
  fee?: number;
  /**
   * Sydney hour on the evening before at which signups close (James
   * 2026-11-04: 20:00). Absent = bookable until `endHour` on the day, as
   * before. Only booking closes: the session stays live for the admin, /go
   * and walk-ins at the door, which go through `openSpecialSessions`.
   */
  closesEveHour?: number;
  /**
   * Run online rather than in a room (2026-11-05): no fee, no address, no
   * check-in at a door. Open to 共创会员 and the 导师团 only; before each one
   * James adds them to a WeChat group for that session and posts the Zoom
   * link there — the site itself never shows a link.
   */
  online?: true;
};

/**
 * In a room in Chatswood, weekly from 20 October 2026, $30 + GST each. Kept
 * with their fee so past sessions' payments still read correctly.
 */
const PAID_TUESDAYS = ["2026-10-20", "2026-10-27", "2026-11-03"];

/**
 * Online from 10 November 2026 (2026-11-05), 10:30–12:00 Sydney time: James
 * builds a real product live with AI. No ticket — a 共创会员 or the 导师团 gets
 * in. Listed to 22 December, the last Tuesday of the first membership cohort;
 * the New Year weeks are not scheduled yet. 24 November is not held (James
 * 2026-11-18: cohort 1 moved to December); 17 November, cancelled on the day,
 * stays listed because it is in the past and signups for it point at it.
 */
const ONLINE_TUESDAYS = ["2026-11-10", "2026-11-17", "2026-12-01", "2026-12-08", "2026-12-15", "2026-12-22"];

export const SPECIAL_SESSIONS: readonly SpecialSession[] = [
  { date: "2026-10-06", kind: "tuesday", endHour: 12, cap: 15 },
  { date: "2026-10-13", kind: "tuesday", endHour: 12, cap: 15 },
  // Twelve from 20 October: the room seats about that many (James 2026-10-15).
  // 3 November ran as a whole day, 10:30–15:30 (James 2026-11-02). It did not
  // work: lunch could not be kept to time and the afternoon never started.
  ...PAID_TUESDAYS.map((date) => ({
    date,
    kind: "tuesday" as const,
    endHour: date === "2026-11-03" ? 15 : 12,
    cap: 12,
    fee: 30,
  })),
  // Online: over by 12:00. No room, so the cap only stops a runaway list. Signups
  // still close at 20:00 the night before (James 2026-11-04), which is when
  // the WeChat group for the morning is put together.
  ...ONLINE_TUESDAYS.map((date) => ({
    date,
    kind: "tuesday" as const,
    endHour: 12,
    cap: 200,
    closesEveHour: 20,
    online: true as const,
  })),
];

/** The fee for a date before GST, or null when it is free (every Thursday, the first two Tuesdays, every online Tuesday). */
export function feeFor(date: string): number | null {
  return SPECIAL_SESSIONS.find((session) => session.date === date)?.fee ?? null;
}

/** Whether a date is an online Build Tuesday (from 2026-11-10). */
export function isOnlineSession(date: string): boolean {
  return SPECIAL_SESSIONS.some((session) => session.date === date && session.online === true);
}

/**
 * Online Tuesdays open to anyone who signs up, member or not (2026-11-06):
 * the first Tuesday of cohort 1, so newcomers can try one morning. Every other
 * online Tuesday stays members and mentors only.
 */
const OPEN_TRIAL_TUESDAYS: readonly string[] = ["2026-11-10"];

/** Whether a date is an open-trial online Tuesday (see OPEN_TRIAL_TUESDAYS). */
export function isOpenTrialSession(date: string): boolean {
  return OPEN_TRIAL_TUESDAYS.includes(date) && isOnlineSession(date);
}

/** The next open-trial Tuesday still taking signups, or null when there is none. */
export function upcomingOpenTrial(): string | null {
  return upcomingBookableSpecialSessions().find((session) => isOpenTrialSession(session.date))?.date ?? null;
}

/**
 * What a signup's chosen session means (2026-11-08). "none" (the class card,
 * or "no morning yet") and an empty value are no session. A date still on
 * offer is booked. Anything else — a date that closed after the form was
 * opened, or a crafted value — is refused out loud as closed, so the person
 * is never shown a success screen with nothing booked.
 */
export function resolveSessionChoice(raw: string | null, bookable: readonly string[]): { firstSession: string | null; closed: boolean } {
  if (!raw || raw === "none") return { firstSession: null, closed: false };
  if (bookable.includes(raw)) return { firstSession: raw, closed: false };
  return { firstSession: null, closed: true };
}

/** Whether a date is one of the special sessions above. */
export function isSpecialSession(date: string): boolean {
  return SPECIAL_SESSIONS.some((session) => session.date === date);
}

/**
 * Special sessions that can still be booked, soonest first.
 *
 * Pure in (today, hour) so the tests can stand on any day. Same rollover as a
 * Thursday: offered up to the morning itself, gone once it has ended.
 */
export function openSpecialSessions(today: string, hour: number): SpecialSession[] {
  const horizon = new Date(`${today}T00:00:00Z`);
  horizon.setUTCDate(horizon.getUTCDate() + SPECIAL_HORIZON_DAYS);
  const last = horizon.toISOString().slice(0, 10);
  return SPECIAL_SESSIONS.filter(
    (session) => (session.date > today || (session.date === today && hour < session.endHour)) && session.date <= last,
  ).sort((a, b) => (a.date < b.date ? -1 : 1));
}

/**
 * Special sessions someone can still sign up for: `openSpecialSessions` minus
 * any past its evening-before cut-off (`closesEveHour`). Pure, like that one.
 */
export function bookableSpecialSessions(today: string, hour: number): SpecialSession[] {
  return openSpecialSessions(today, hour).filter((session) => {
    if (session.closesEveHour === undefined) return true;
    const eve = new Date(`${session.date}T00:00:00Z`);
    eve.setUTCDate(eve.getUTCDate() - 1);
    const eveDate = eve.toISOString().slice(0, 10);
    return today < eveDate || (today === eveDate && hour < session.closesEveHour);
  });
}

/**
 * Build Tuesday is on hold (James 2026-12-01): not offered to anyone, and its
 * pages, nav links and the 共创会员 sale (which is four Tuesdays) are hidden
 * with it. Past Tuesdays, their records and the admin views are untouched.
 * Flip back to false to bring Tuesday back; every hidden entry reads this.
 */
export const TUESDAY_PAUSED = true;

/** `bookableSpecialSessions` against the real Sydney clock; nothing while Tuesday is paused. */
export function upcomingBookableSpecialSessions(): SpecialSession[] {
  if (TUESDAY_PAUSED) return [];
  return bookableSpecialSessions(sydneyToday().toISOString().slice(0, 10), sydneyHour());
}

/**
 * How far ahead a special session is offered. Tuesdays are weekly from
 * 2026-10-20 and listed months ahead; offering all of them would put nine
 * Tuesdays in every signup dropdown. Fourteen days: the next two Tuesdays
 * (three on a Tuesday morning, when that day's is still open).
 */
const SPECIAL_HORIZON_DAYS = 14;

/** `openSpecialSessions` against the real Sydney clock. */
export function upcomingSpecialSessions(): SpecialSession[] {
  return openSpecialSessions(sydneyToday().toISOString().slice(0, 10), sydneyHour());
}

/**
 * Every date someone can sign up for: the next `count` open Thursdays plus any
 * special session still open, in date order.
 *
 * ★ The whitelist for every route that books a date. Until 2026-10-04 they all
 * checked `nextThursdays()`, which would have quietly stored a Tuesday signup
 * as "no session" while telling the person they were in.
 */
export function bookableSessions(count = 6): string[] {
  return [...openThursdays(count), ...upcomingBookableSpecialSessions().map((session) => session.date)].sort();
}

/**
 * How close the next session has to be before the wall looks forward.
 *
 * Three days puts the switch on the Sunday/Monday boundary: Monday through
 * Thursday the wall is about the session coming up, Thursday noon through
 * Sunday it is about the one that just happened.
 */
const LOOK_AHEAD_DAYS = 3;

/**
 * Which session the member wall should be grouped around right now.
 *
 * Deliberately not `nextThursdays(1)[0]`, which is right for the signup form
 * and wrong here. That value rolls over to next week at noon on a Thursday —
 * so the moment a session ended, everyone who had been at it dropped out of
 * the wall's first group and the page fell back to one flat list.
 *
 * Measured 2026-08-27 21:50, the evening of the fourth session: the wall's
 * only heading was "所有成员". The people who had spent the morning together
 * were no longer grouped anywhere, and lunch — when someone is trying to work
 * out who it was they had just been talking to — is exactly when that grouping
 * is worth the most. The page was turning itself off during its best hours.
 *
 * The rule is "whichever Thursday is nearer", which needs no story about how
 * long a memory lasts: within three days of the next session the wall looks
 * forward, otherwise it looks back at the last one.
 *
 * Never returns a Thursday before the meetup existed — early on there is no
 * previous session to look back at, so the next one stands.
 */
export function sessionInFocus(nextSession: string, today: string): string {
  const day = 24 * 60 * 60 * 1000;
  const daysAway = Math.round(
    (Date.parse(`${nextSession}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / day,
  );

  if (daysAway <= LOOK_AHEAD_DAYS) return nextSession;

  const iso = previousHeldThursday(nextSession);
  return iso >= FIRST_SESSION ? iso : nextSession;
}

/**
 * `sessionInFocus` against the real clock, plus which way it is looking.
 *
 * `past` is derived from the same call rather than by comparing the date with
 * today, because on a Thursday evening the session in focus *is* today and a
 * date comparison would call that "upcoming" — the one case the whole helper
 * exists for. Reading it off the branch that was actually taken cannot drift.
 */
export function focusSession(): { date: string; past: boolean } {
  const next = nextThursdays(1)[0];
  // A Thursday the public site does not offer yet is never the one in focus.
  const date = publicThursdays([next]).length > 0
    ? sessionInFocus(next, sydneyToday().toISOString().slice(0, 10))
    : previousHeldThursday(next);

  return { date, past: date !== next };
}

/** Formats an ISO date for display, e.g. "8月13日（周四）" or "Thu 13 Aug". */
export function formatSession(isoDate: string, lang: Lang): string {
  const date = new Date(`${isoDate}T00:00:00Z`);

  if (lang !== "en") {
    const month = date.getUTCMonth() + 1;
    const day = date.getUTCDate();
    // The weekday comes from the date: until Build Tuesday every session was
    // a Thursday and this said 周四 whatever the date was.
    const formatted = `${month}月${day}日（周${"日一二三四五六"[date.getUTCDay()]}）`;

    // Built here rather than read from the copy bundle, so it misses the
    // conversion that bundle gets: 周 is 週 in Traditional.
    //
    // ⚠️ One character swapped by hand, deliberately NOT the converter. This
    // file is imported by client code (the weekly poster, via poster-card),
    // and importing the converter here put its whole dictionary into that
    // bundle. 月, 日 and the weekday digits are identical in both scripts, so 周 is the only
    // character this string can ever contain that differs — and
    // `tests/session-focus.test.mts` checks that against the real converter.
    return lang === "zh-Hant" ? formatted.replace("周", "週") : formatted;
  }

  return new Intl.DateTimeFormat("en-AU", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

/**
 * A session's date plus, for a special session, its name — "10月6日（周二）·
 * Build Tuesday". For lists where both kinds sit side by side (/my), so a
 * Tuesday does not read as a Thursday that moved. The name is a proper noun
 * and the same in every language.
 */
export function sessionName(isoDate: string, lang: Lang): string {
  const date = formatSession(isoDate, lang);
  return isSpecialSession(isoDate) ? `${date} · Build Tuesday` : date;
}

/**
 * The session an admin link with `?day=tue` or `?day=thu` means (2026-11-02):
 * the next Build Tuesday from today, or the Thursday in focus (today's until
 * it is over, so the after-session pages still find it). Lets the admin menu
 * keep Tuesday and Thursday apart with fixed links. Null for anything else.
 */
export function sessionForDay(day: unknown): string | null {
  if (day === "thu") return focusSession().date;
  if (day !== "tue") return null;
  const today = sydneyToday().toISOString().slice(0, 10);
  return SPECIAL_SESSIONS.map((item) => item.date).filter((date) => date >= today).sort()[0] ?? null;
}

/**
 * The session the organiser's check-in desk (/admin, /admin/door) is set up
 * for: a special session on its own day, otherwise `focusSession`.
 *
 * On a Build Tuesday `focusSession` is still looking ahead to Thursday, which
 * is right for the member wall and wrong for the desk — the people walking in
 * that morning are the Tuesday's. All day rather than until it ends, for the
 * same reason the desk looks back on a Thursday afternoon: that is when a
 * no-show or a missed check-in gets fixed up.
 */
/**
 * The session the desk, "today" and the waitlist open on (2026-11-02): the
 * nearer of the next desk session and the next Build Tuesday — so on the
 * evening before a Tuesday it is that Tuesday.
 */
export function deskFocus(): string {
  const today = sydneyToday().toISOString().slice(0, 10);
  const upcomingTuesday = SPECIAL_SESSIONS.map((item) => item.date).filter((date) => date >= today).sort()[0];
  return [deskSession(), upcomingTuesday].filter(Boolean).sort()[0] as string;
}

export function deskSession(): string {
  const today = sydneyToday().toISOString().slice(0, 10);
  return isSpecialSession(today) ? today : focusSession().date;
}

/**
 * The other dates in `held` that fall in the same Monday–Sunday week as `date`.
 *
 * One morning a week (James 2026-10-05): a week's Build Tuesday and its
 * Thursday are alternatives, not a pair — signing up for one gives up the
 * other, so each room keeps its places for people who will actually use them.
 * Pure, so the rule is tested without a clock or a database.
 */
export function sameWeekSessions(date: string, held: readonly string[]): string[] {
  const monday = (iso: string) => {
    const day = new Date(`${iso}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
    return day.toISOString().slice(0, 10);
  };
  const week = monday(date);
  return [...new Set(held)].filter((other) => other !== date && /^\d{4}-\d{2}-\d{2}$/.test(other) && monday(other) === week);
}
