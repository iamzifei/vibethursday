/**
 * The ticketed trial Thursdays (2026-12-04, src/lib/trial.ts, /admin/trial):
 * two Thursdays from 4 March 2027, ticket counts typed in by hand from
 * outside ticketing sites, the rest counted from what the site records.
 *
 * DB part against a throwaway local Postgres:
 *   FEE_TEST_DATABASE_URL=postgres://127.0.0.1:55433/vt_d npm test
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";

import {
  emptyTrialRecord,
  isTrialThursday,
  parseCount,
  parseTrialForm,
  percent,
  ticketsSold,
  TRIAL_THURSDAYS,
  trialMetrics,
  type TrialCounts,
} from "../src/lib/trial.ts";
import { SKIPPED_THURSDAYS } from "../src/lib/sessions.ts";
import { ADMIN_NAV } from "../src/lib/admin-nav.ts";

const root = path.resolve(import.meta.dirname, "..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");

const ZERO: TrialCounts = { checkedIn: 0, saidIndustry: 0, sessionNotes: 0, feedback: 0, wantsCall: 0, returning: 0, english: 0 };

/** A FormData-like reader over a plain object; arrays are multi-valued fields. */
function form(fields: Record<string, string | string[]>) {
  return {
    get: (name: string) => {
      const value = fields[name];
      return Array.isArray(value) ? value[0] : (value ?? null);
    },
    getAll: (name: string) => {
      const value = fields[name];
      return value === undefined ? [] : Array.isArray(value) ? value : [value];
    },
  };
}

test("the two trial Thursdays are Thursdays, after the break, none of them skipped", () => {
  assert.deepEqual([...TRIAL_THURSDAYS], ["2027-03-04", "2027-03-11"]);
  for (const date of TRIAL_THURSDAYS) {
    assert.equal(new Date(`${date}T00:00:00Z`).getUTCDay(), 4, date);
    assert.ok(!SKIPPED_THURSDAYS.includes(date), `${date} is skipped`);
  }
  assert.ok(isTrialThursday("2027-03-04"));
  assert.ok(!isTrialThursday("2027-02-18"), "18 February is no longer held");
  assert.ok(!isTrialThursday("2026-12-10"), "the last free Thursday is not a trial one");
  assert.ok(!isTrialThursday(undefined));
});

test("a typed count: blank is not entered (null), not zero; junk is refused", () => {
  assert.equal(parseCount(""), null);
  assert.equal(parseCount("  "), null);
  assert.equal(parseCount(null), null);
  assert.equal(parseCount("0"), 0);
  assert.equal(parseCount(" 12 "), 12);
  assert.equal(parseCount("9999"), 9999);
  for (const bad of ["-1", "1.5", "12a", "10000", "1e3"]) assert.equal(parseCount(bad), undefined, bad);
});

test("★ the form: a trial date, whole counts, a trimmed note, digit volunteer ids once each", () => {
  const filled = form({
        session: "2027-03-11",
        tickets_humanitix: "20",
        tickets_luma: "",
        tickets_eventbrite: "3",
        tickets_other: "",
        refunds: "2",
        headcount: "",
        needs_logged: "9",
        review_note: "  一页复盘在共享盘  ",
        volunteers: ["12", "12", "x", "34"],
      });
  const record = parseTrialForm(filled.get, filled.getAll);
  assert.ok(record);
  assert.equal(record.session, "2027-03-11");
  assert.deepEqual(record.tickets, { humanitix: 20, luma: null, eventbrite: 3, other: null });
  assert.equal(record.refunds, 2);
  assert.equal(record.headcount, null);
  assert.equal(record.needsLogged, 9);
  assert.equal(record.reviewNote, "一页复盘在共享盘");
  assert.deepEqual(record.volunteerIds, ["12", "34"]);

  const reader = form({ session: "2026-12-10" });
  assert.equal(parseTrialForm(reader.get, reader.getAll), undefined, "not a trial Thursday");
  const junk = form({ session: "2027-03-04", refunds: "-3" });
  assert.equal(parseTrialForm(junk.get, junk.getAll), undefined, "a bad count refuses the whole form");
  const blank = form({ session: "2027-03-04", review_note: "   " });
  assert.equal(parseTrialForm(blank.get, blank.getAll)?.reviewNote, null);
});

test("tickets sold: the platforms typed in, added; nothing typed is null, not 0", () => {
  assert.equal(ticketsSold(emptyTrialRecord("2027-03-04").tickets), null);
  assert.equal(ticketsSold({ humanitix: 0, luma: null, eventbrite: null, other: null }), 0);
  assert.equal(ticketsSold({ humanitix: 10, luma: 5, eventbrite: null, other: 1 }), 16);
});

test("★ metrics: kept = sold − refunds; the hand count wins over the estimate; rates against targets", () => {
  const record = { ...emptyTrialRecord("2027-03-04"), tickets: { humanitix: 30, luma: 10, eventbrite: null, other: null }, refunds: 4 };
  const counts = { ...ZERO, checkedIn: 20, saidIndustry: 18, feedback: 6 };

  const estimated = trialMetrics(record, counts);
  assert.equal(estimated.sold, 40);
  assert.equal(estimated.kept, 36);
  // 36 kept × the archive's show-up rate (0.85) = 31, above the 20 checked in.
  assert.equal(estimated.estimate, 31);
  assert.equal(estimated.attendanceFrom, "estimate");
  assert.equal(estimated.checkinRate.met, true, "20 / 31 ≥ 50%");
  assert.equal(estimated.industryRate.met, false, "18 / 31 < 80%");
  assert.equal(estimated.needsRate.met, null, "no need count typed in: no rate");
  assert.equal(estimated.feedbackMet, true);

  const counted = trialMetrics({ ...record, headcount: 22, needsLogged: 11 }, counts);
  assert.equal(counted.attendance, 22);
  assert.equal(counted.attendanceFrom, "headcount");
  assert.equal(counted.industryRate.met, true, "18 / 22 ≥ 80%");
  assert.equal(counted.needsRate.met, true, "11 ≥ 22 / 2");
  assert.equal(percent(counted.checkinRate.rate), "91%");
});

test("metrics with nothing typed in: no tickets, no base, no rates — and check-ins never rated against themselves", () => {
  const none = trialMetrics(emptyTrialRecord("2027-03-11"), ZERO);
  assert.equal(none.sold, null);
  assert.equal(none.kept, null);
  assert.equal(none.attendance, null);
  assert.equal(none.checkinRate.rate, null);
  assert.equal(none.feedbackMet, false);

  const onlyCheckins = trialMetrics(emptyTrialRecord("2027-03-11"), { ...ZERO, checkedIn: 12, saidIndustry: 6 });
  assert.equal(onlyCheckins.attendanceFrom, "checkins");
  assert.equal(onlyCheckins.checkinRate.rate, null);
  assert.equal(onlyCheckins.industryRate.rate, 0.5);

  // More refunds than sales is a typo, not a negative room.
  assert.equal(trialMetrics({ ...emptyTrialRecord("2027-03-11"), tickets: { humanitix: 2, luma: null, eventbrite: null, other: null }, refunds: 5 }, ZERO).kept, 0);
});

test("★ /admin/trial is in the menu, organiser-only, and its route asks for the admin permission", () => {
  assert.ok(ADMIN_NAV.some((group) => group.links.some((link) => link.href === "/admin/trial" && !link.perm)));
  assert.match(read("src/app/admin/trial/page.tsx"), /isAdminSession/);
  const route = read("src/app/api/admin/trial/route.ts");
  assert.match(route, /authorise\(request, "admin"/);
  assert.match(route, /fromThisSite\(/);
  assert.match(route, /setSessionTheme\(/, "the theme of a trial Thursday is set here, past LAST_OPEN_THURSDAY");
});

const db = process.env.FEE_TEST_DATABASE_URL;

test(
  "★ db: a saved trial Thursday reads back; counts come from check-ins, notes and feedback",
  { skip: db ? false : "set FEE_TEST_DATABASE_URL to a throwaway local Postgres to run this" },
  async () => {
    assert.ok(["localhost", "127.0.0.1", "::1", "[::1]"].includes(new URL(db!).hostname), "only a database on this machine");
    process.env.DATABASE_URL = db;
    const { ensureSchema, getPool, getSessionTheme, getTrialCounts, getTrialRecords, saveTrialRecord, setSessionTheme } = await import("../src/lib/db.ts");
    await ensureSchema();
    const pool = getPool();
    const session = "2027-03-04";
    const stamp = Date.now();
    const ids: string[] = [];
    const insert = async (name: string, lang: string, industry: string | null, sessions: string[]) =>
      (
        await pool.query<{ id: string }>(
          `INSERT INTO signups (name, wechat, lang, industry, sessions) VALUES ($1, $2, $3, $4, $5::date[]) RETURNING id::text AS id`,
          [name, `${name}-${stamp}`, lang, industry, sessions],
        )
      ).rows[0].id;
    try {
      await pool.query(`DELETE FROM trial_sessions WHERE session = $1::date`, [session]);
      await pool.query(`DELETE FROM checkins WHERE session = $1::date`, [session]);
      await pool.query(`DELETE FROM feedback WHERE session = $1::date`, [session]);
      await pool.query(`DELETE FROM person_session_notes WHERE session = $1::date`, [session]);

      // Unsaved: an empty record, nulls not zeros.
      const [before] = await getTrialRecords([session]);
      assert.deepEqual(before, emptyTrialRecord(session));

      const regular = await insert("Ra", "zh", "retail", ["2026-11-26"]);
      const visitor = await insert("Vi", "en", null, []);
      const tagged = await insert("Ta", "zh", null, []);
      ids.push(regular, visitor, tagged);
      for (const id of ids) await pool.query(`INSERT INTO checkins (session, signup_id, source) VALUES ($1::date, $2::bigint, 'qr')`, [session, id]);
      // Industry told at the door and written on /admin/tag counts too.
      await pool.query(`INSERT INTO person_profiles (signup_id, industry) VALUES ($1::bigint, 'law')`, [tagged]);
      await pool.query(`INSERT INTO person_session_notes (signup_id, session, note) VALUES ($1::bigint, $2::date, '想做排班')`, [tagged, session]);
      await pool.query(`INSERT INTO feedback (session, rating, wants_call) VALUES ($1::date, 5, true), ($1::date, 4, false)`, [session]);

      const counts = (await getTrialCounts([session])).get(session);
      assert.deepEqual(counts, { checkedIn: 3, saidIndustry: 2, sessionNotes: 1, feedback: 2, wantsCall: 1, returning: 1, english: 1 });

      const record = { ...emptyTrialRecord(session), tickets: { humanitix: 12, luma: 3, eventbrite: null, other: null }, refunds: 1, reviewNote: "ok", volunteerIds: [regular] };
      await saveTrialRecord(record);
      await saveTrialRecord({ ...record, refunds: 2 });
      const [after] = await getTrialRecords([session]);
      assert.deepEqual(after, { ...record, refunds: 2 }, "the last save wins");

      // A trial Thursday is after LAST_OPEN_THURSDAY; its theme can still be set and cleared.
      await setSessionTheme(session, "AI 员工");
      assert.equal(await getSessionTheme(session), "AI 员工");
      await setSessionTheme(session, "");
      assert.equal(await getSessionTheme(session), null);
    } finally {
      await pool.query(`DELETE FROM trial_sessions WHERE session = $1::date`, [session]);
      await pool.query(`DELETE FROM feedback WHERE session = $1::date`, [session]);
      if (ids.length) await pool.query(`DELETE FROM signups WHERE id = ANY($1::bigint[])`, [ids]);
      await pool.end();
    }
  },
);
