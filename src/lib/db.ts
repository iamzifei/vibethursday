import { Pool } from "pg";
import { admission, bookedOnAnother, capFor, exactSignupName, sameSignupName } from "./capacity.ts";
import { nameHint } from "./my-signup.ts";
import { isOpenTrialSession } from "./sessions.ts";
import { BOT_SOURCE, botAlready, botNameKey, findBotRow } from "./bot-signup.ts";
import type { SessionQuestion } from "./session-questions.ts";
import { REVIEW_BUDGET_SQL, spendFrom } from "./coach-budget.ts";
import { classifyLane, type Lane } from "./questions.ts";
// Relative, not "@/": scripts/ and tests/ load this through Node's type stripper,
// which cannot resolve the tsconfig path alias.
import { fallbackSlug, type AssetKind, type Platform, type ProductStage, type ProfileInput, type Role } from "./members.ts";
import { newDeckCode, newPresenterKey } from "./deck.ts";
import { readBrief, refundSpeakerReview, spendSpeakerReview, storedReview, type Brief, type Review } from "./speak.ts";
import type { CheckinSource } from "./checkin.ts";
import { type Attend, cohortValidUntilSql, MEMBERSHIP, MEMBERSHIP_4W_FROM, newMemberRef, PAST_CLASS_IDS, YEARLY_MEMBERSHIP_COURSES, YEARLY_MEMBERSHIP_ID } from "./course.ts";
import type { PersonLevel, PersonProfile, PersonRole } from "./person-profile.ts";
import type { ProgressEntry, ProgressInput } from "./progress.ts";
import type { DeskRow } from "./desk.ts";
import type { OwnerLeadRecord } from "./owner-lead.ts";
import type { PersonRoleKind } from "./person-roles.ts";
import { emptyTrialRecord, TRIAL_THURSDAYS, type TrialCounts, type TrialRecord } from "./trial.ts";

/**
 * The SQL list of orders that make a 共创会员 for a year
 * (`YEARLY_MEMBERSHIP_COURSES`: the 10/25 class and the yearly membership),
 * for the membership checks below. Built from constants in this repository,
 * never from input; the quote doubling is only so a stray apostrophe could
 * not break the statement.
 */
const MEMBER_COURSES_SQL = YEARLY_MEMBERSHIP_COURSES.map((id) => `'${id.replace(/'/g, "''")}'`).join(", ");

/** `PAST_CLASS_IDS` as a SQL list: a paid order for one of these makes the current class a refresher. */
const PAST_CLASSES_SQL = PAST_CLASS_IDS.map((id) => `'${id.replace(/'/g, "''")}'`).join(", ");

/**
 * SQL condition: the person behind order `o` (by signup or by WeChat ID, the
 * same matching as isMember) has a paid order for an earlier class.
 */
const TOOK_CLASS_SQL = (o: string) => `EXISTS (
  SELECT 1 FROM course_orders p
   WHERE p.course IN (${PAST_CLASSES_SQL}) AND p.status = 'paid'
     AND (p.signup_id = ${o}.signup_id
          OR (btrim(p.wechat) <> ''
              AND lower(regexp_replace(p.wechat, '\\s+', '', 'g')) = lower(regexp_replace(${o}.wechat, '\\s+', '', 'g')))))`;

/**
 * How long one yearly payment keeps someone a member: a year, plus a week's
 * grace (2026-11-02). The yearly subscription renews on the anniversary but
 * its invoice is paid an hour or more later — days, on a card retry — and a
 * paying member must not drop out in between. Unchanged by the 4-week
 * membership of 2026-11-05, which has its own rule below.
 */
const MEMBER_WINDOW = "1 year 7 days";

/**
 * Whether a paid order still makes someone a 共创会员, as an SQL condition
 * on the `course_orders` row reached through `alias` (e.g. "o", or "" for the
 * table itself). The callers add `status = 'paid'` themselves.
 *
 * Two kinds of order (2026-11-05, course.ts):
 *  - yearly (the 10/25 class, the yearly membership): within a year and a
 *    week of payment — exactly the rule every check used before;
 *  - 4-week (`MEMBERSHIP.id`): until the end of the cohort the payment falls
 *    in (`cohortValidUntilSql`); NULL, so never, once past the last cohort.
 * `membershipValidUntil` in course.ts is the same rule in code.
 */
function memberActiveSql(alias: string): string {
  const col = (name: string) => (alias ? `${alias}.${name}` : name);
  return `((${col("course")} IN (${MEMBER_COURSES_SQL}) AND ${col("paid_at")} > now() - interval '${MEMBER_WINDOW}')`
    + ` OR (${col("course")} = '${MEMBERSHIP.id}' AND now() < ${cohortValidUntilSql(col("paid_at"))}))`;
}

/**
 * Postgres access.
 *
 * The pool is cached on globalThis because Next.js re-evaluates modules on every
 * hot reload in development — without the cache each reload would open a fresh
 * pool and the database would run out of connections within a few minutes.
 */

type PoolCache = {
  pool: Pool | undefined;
  schemaReady: Promise<void> | undefined;
};

const cache = globalThis as unknown as { __vibeThursdayDb?: PoolCache };

cache.__vibeThursdayDb ??= { pool: undefined, schemaReady: undefined };

export function getPool(): Pool {
  const store = cache.__vibeThursdayDb!;

  if (!store.pool) {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
      throw new Error("DATABASE_URL is not set");
    }

    store.pool = new Pool({
      connectionString,
      // The app and the database sit in the same Zeabur project and talk over
      // the private internal network, so TLS is off by default. Setting
      // DATABASE_SSL=require turns on TLS *with* certificate verification —
      // there is deliberately no option here that skips verification.
      ssl: process.env.DATABASE_SSL === "require" ? true : undefined,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }

  return store.pool;
}

/**
 * Creates the signups table if it does not exist.
 *
 * Running migrations from the app rather than a separate step keeps deployment
 * to a single command, which matters because this project has no CI. The work
 * is done at most once per process — the in-flight promise is cached, so
 * concurrent first requests all wait on the same statement rather than racing.
 */
export function ensureSchema(): Promise<void> {
  const store = cache.__vibeThursdayDb!;

  store.schemaReady ??= (async () => {
    const pool = getPool();

    await pool.query(`
      CREATE TABLE IF NOT EXISTS signups (
        id            bigserial PRIMARY KEY,
        name          text NOT NULL,
        email         text NOT NULL,
        wechat        text,
        building      text,
        demo_intent   text,
        first_session date,
        source        text,
        lang          text,
        created_at    timestamptz NOT NULL DEFAULT now(),
        updated_at    timestamptz NOT NULL DEFAULT now()
      )
    `);

    // Added after launch. IF NOT EXISTS keeps this safe to run against the
    // table created by the original schema above.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS bot_check text`);

    // Email stopped being mandatory once the Chinese form started asking for a
    // WeChat ID instead — most of that audience does not check email.
    await pool.query(`ALTER TABLE signups ALTER COLUMN email DROP NOT NULL`);

    // Case-insensitive uniqueness: signing up twice with "Me@x.com" and
    // "me@x.com" is one person changing their mind, not two attendees.
    // Postgres allows unlimited NULLs in a unique index, so rows with no email
    // are simply not constrained by this one.
    await pool.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS signups_email_lower_idx
      ON signups (lower(email))
    `);

    // The same guarantee for people who only left a WeChat ID.
    await pool.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS signups_wechat_lower_idx
      ON signups (lower(wechat))
    `);

    // What they would like to talk about this week. Separate from `building`:
    // that is a standing description of their work, this changes week to week.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS topic text`);

    // Values this person used to be known by in the WeChat column: a nickname
    // typed where the ID should go, or an ID they have since changed (WeChat
    // allows that once a year). Kept so the old value still finds them — but
    // only together with their name, because nicknames collide. Written by
    // `correctWechat`, from /admin. Added 2026-09-28.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS wechat_former text[] NOT NULL DEFAULT '{}'`);

    // Every session this person has signed up for, not just the latest.
    // `first_session` alone was overwritten on each re-signup, so a regular
    // who came back for week two silently vanished from week one's count and
    // the historical headcount kept shrinking.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS sessions date[] NOT NULL DEFAULT '{}'`);

    // ⚠️ There used to be a backfill here — "a row with no sessions gets its
    // first_session" — for rows created before this column existed. It ran on
    // every process start, long after those rows were gone, and from the day the
    // waitlist arrived it did real damage: a waitlisted signup has no sessions
    // and a first_session, so every deploy quietly booked the whole waitlist
    // (and would re-book anyone who cancelled their only Thursday on /my).
    // Found 2026-09-28 with seven such rows on one session. Removed; the repair
    // for what it did is below, after the waitlist column.

    // Which other times this person could make. Asked of everyone, not just
    // the people who cannot do Thursdays: whether a second session is worth
    // running depends on total demand, and a Thursday regular who would also
    // come on a Saturday is part of that number.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS availability text[] NOT NULL DEFAULT '{}'`);

    // Which models this person uses, and roughly how heavily. Both optional on
    // the form, so an empty array and a NULL are ordinary answers here — they
    // mean "did not say", which is not the same as "uses nothing" and must not
    // be counted as either.
    //
    // Values carry an `intl_` / `cn_` prefix so the overseas-vs-China split the
    // question exists to measure is a prefix match on this column alone.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS ai_models text[] NOT NULL DEFAULT '{}'`);

    // A band, not a number: asking for a token count would send people to three
    // different billing pages, and the column would come back mostly empty.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS ai_spend text`);

    // Why they came, one answer per session: {"2026-09-24": "biz", ...}. A map
    // rather than a column because the same person can come for a different
    // reason next week, and a single column would let that overwrite this
    // week's answer — the failure described at the top of questions.ts.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS purposes jsonb NOT NULL DEFAULT '{}'::jsonb`);

    // How familiar with AI, and which industry (signup-profile.ts). Plain
    // nullable text, one answer per person: unlike `purposes` these describe
    // the person, not the morning. NULL means "did not say" — every row from
    // before the questions existed — and must never be counted as an answer.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS ai_level text`);
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS industry text`);

    // The one-tap "what else would you come to" on the signup confirmation
    // (signup-interest.ts): 'tuesday' | 'class' | 'none'. One answer per
    // person, the latest tap wins. NULL = not asked or did not tap.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS interest text`);

    // What a business owner most wants AI for (signup-profile.ts BIZ_FOCUS,
    // 2026-10-05). Empty = not asked or not answered.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS biz_focus text[] NOT NULL DEFAULT '{}'`);

    // What a business owner left on /boss (owner-lead.ts, 2026-11-19): shop,
    // size, the one job they want AI to take, whether they agreed to be
    // followed up on WeChat, and when. NULL = never used that form.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS owner_lead jsonb`);

    // WeChat login (wechat-auth.ts, 2026-10-04): the service account's openid
    // for this person, once they have proved which signup is theirs. One
    // signup per openid — the partial unique index is what stops one WeChat
    // being tied to two rows when two binds race.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS wechat_openid text`);
    await pool.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS signups_wechat_openid_idx
      ON signups (wechat_openid) WHERE wechat_openid IS NOT NULL
    `);

    // Scan to log in on a computer (2026-10-05, wechat-auth.ts): one row per
    // QR code shown. pending → approved (a phone confirmed) → used (the
    // computer collected it). Five minutes, once; old rows are swept on insert.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS wechat_qr_logins (
        token text PRIMARY KEY,
        created_at timestamptz NOT NULL DEFAULT now(),
        status text NOT NULL DEFAULT 'pending',
        signup_id bigint,
        openid text
      )
    `);
    // The number the phone must pick (newQrPin). Wrong pick = 'rejected'.
    await pool.query(`ALTER TABLE wechat_qr_logins ADD COLUMN IF NOT EXISTS pin text`);

    // Sessions this person is waitlisted for (`capacity.ts`). Kept apart from
    // `sessions` so every existing headcount — /admin, signup-stats, the
    // export — keeps counting only people with a place, with no change.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS waitlist date[] NOT NULL DEFAULT '{}'`);

    // When each waitlisted session was joined, as {"2026-10-01": timestamp}.
    // The queue order — /admin's list and "you are #3" on /my — is by this, not
    // by when the person first ever signed up (2026-09-28: a regular from
    // August was first in line for a waitlist they joined that evening).
    // Entries on the waitlist before this existed get their row's updated_at,
    // filled once and then frozen: for most, joining was their latest change.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS waitlist_since jsonb NOT NULL DEFAULT '{}'`);
    await pool.query(`
      UPDATE signups
         SET waitlist_since = waitlist_since || (
               SELECT jsonb_object_agg(w::text, to_jsonb(updated_at))
                 FROM unnest(waitlist) AS w
                WHERE NOT waitlist_since ? w::text)
       WHERE EXISTS (SELECT 1 FROM unnest(waitlist) AS w WHERE NOT waitlist_since ? w::text)
    `);

    // Repair for the removed backfill above: a session that is both booked and
    // waitlisted was waitlisted, and the booking was the backfill's. Nothing
    // else writes both (every path that books a session also removes it from
    // the waitlist), so this is exact, idempotent, and cheap to leave in.
    await pool.query(`
      UPDATE signups
         SET sessions = ARRAY(SELECT d FROM unnest(sessions) AS d WHERE NOT (d = ANY(waitlist)) ORDER BY d)
       WHERE sessions && waitlist
    `);

    // ── Member wall ──────────────────────────────────────────────────
    // One row per person who claimed their card. `signup_id` is the only way
    // in, which is what keeps the wall to people who actually turned up: there
    // is no open registration anywhere on this site.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS members (
        id            bigserial PRIMARY KEY,
        signup_id     bigint NOT NULL UNIQUE REFERENCES signups(id) ON DELETE CASCADE,
        slug          text NOT NULL UNIQUE,
        display_name  text NOT NULL,
        headline      text,
        bio           text,
        roles         text[] NOT NULL DEFAULT '{}',
        looking_for   text,
        can_help      text,
        tags          text[] NOT NULL DEFAULT '{}',
        -- Two states, not three. A "members only" tier would mean the wall
        -- itself needs a login, and the wall is also the recruitment page.
        hidden        boolean NOT NULL DEFAULT false,
        -- NULL while the card is a draft prefilled from the signup. The wall
        -- only ever shows rows where this is set.
        published_at  timestamptz,
        created_at    timestamptz NOT NULL DEFAULT now(),
        updated_at    timestamptz NOT NULL DEFAULT now()
      )
    `);

    // An organiser's hide, recorded apart from the member's own "keep it off
    // the wall" so that saving the card from /me cannot undo it (2026-09-28
    // review: both wrote the same column).
    //
    // ⚠️ Must stay below the CREATE TABLE above. It once ran before it, which
    // worked on the live database (the table was already there) and failed on
    // an empty one — every request that needed the schema then errored. Every
    // ALTER / index in this function goes after the CREATE of its table;
    // tests/schema-init.test.mts checks that.
    await pool.query(`ALTER TABLE members ADD COLUMN IF NOT EXISTS hidden_by_admin boolean NOT NULL DEFAULT false`);

    // Zero or more per member. A card with no assets is a complete card — that
    // is the whole point, it is what someone who only comes to listen has.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS member_assets (
        id          bigserial PRIMARY KEY,
        member_id   bigint NOT NULL REFERENCES members(id) ON DELETE CASCADE,
        kind        text NOT NULL,
        title       text NOT NULL,
        tagline     text,
        url         text,
        -- Products only: idea / local / beta / live / revenue. Deliberately a
        -- label rather than a gate, so "runs on my laptop" is a state a card
        -- can be in rather than a reason it cannot exist.
        stage       text,
        -- Media and profile links only: xhs / wechat / x / linkedin / …
        platform    text,
        sort_order  int NOT NULL DEFAULT 0,
        created_at  timestamptz NOT NULL DEFAULT now()
      )
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS member_assets_member_idx
      ON member_assets (member_id, sort_order)
    `);

    // Avatars live in the row rather than in object storage. At this size —
    // tens of members, capped at roughly 60 KB each after the browser resizes
    // them — a bucket would be a second system to configure, secure and pay for
    // in exchange for nothing. Postgres moves values this large out of line
    // automatically, and no list query ever selects the bytes.
    await pool.query(`ALTER TABLE members ADD COLUMN IF NOT EXISTS avatar bytea`);
    await pool.query(`ALTER TABLE members ADD COLUMN IF NOT EXISTS avatar_mime text`);
    // Bumped on every upload so the URL changes and caches do not serve the
    // previous face for a month.
    await pool.query(`ALTER TABLE members ADD COLUMN IF NOT EXISTS avatar_version int NOT NULL DEFAULT 0`);

    // ── The Wharf ────────────────────────────────────────────────────
    // A question, once it is a row instead of a column.
    //
    // `signups.topic` is overwritten every time somebody signs up again. That
    // was survivable while the Wharf only displayed it — the worst case was
    // showing a sentence under the wrong week — and stops being survivable the
    // moment an answer hangs off it, because the answer would end up under a
    // question its author never asked, silently. So the sentence is copied out
    // once, here, and never edited again; changing the form later makes a new
    // question rather than rewriting the old one.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS wharf_questions (
        id          bigserial PRIMARY KEY,
        member_id   bigint NOT NULL REFERENCES members(id) ON DELETE CASCADE,
        -- The Thursday it was written for. NULL for the people who said they
        -- can never do Thursday mornings, which is its own true thing to say.
        session     date,
        text        text NOT NULL,
        -- 'question', 'vague' or 'chat'. Sorting, never hiding: see classifyLane().
        lane        text NOT NULL DEFAULT 'question',
        -- 'signup' or 'site'.
        source      text NOT NULL DEFAULT 'signup',
        -- The only state anybody enters. Everything else is derived from what
        -- is attached and how old it is, so a status column cannot drift away
        -- from the rows it claims to summarise.
        closed_at   timestamptz,
        -- What the asker said they got, when they closed it.
        outcome     text,
        -- The one reply they thanked. A receipt on that reply, never a total
        -- on a person: this site has decided four separate times that it does
        -- not rank its members.
        thanked_id  bigint,
        created_at  timestamptz NOT NULL DEFAULT now()
      )
    `);

    // One row per sentence per person per session. This is what makes the
    // copy-out from `signups` safe to run on every page load: re-running it
    // inserts nothing, and editing the form inserts exactly one new row.
    await pool.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS wharf_questions_unique_idx
      ON wharf_questions (member_id, coalesce(session, DATE '1970-01-01'), md5(text))
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS wharf_questions_session_idx
      ON wharf_questions (session DESC NULLS LAST, created_at DESC)
    `);

    // Claims and answers are the same table with a `kind`, because they are the
    // same act — somebody taking a question — differing only in whether it gets
    // settled in the room or on the page. A person may do both.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS wharf_replies (
        id           bigserial PRIMARY KEY,
        question_id  bigint NOT NULL REFERENCES wharf_questions(id) ON DELETE CASCADE,
        member_id    bigint NOT NULL REFERENCES members(id) ON DELETE CASCADE,
        -- 'coming' carries a session and no body; 'answer' the reverse.
        kind         text NOT NULL,
        session      date,
        body         text,
        -- One picture per answer, in the row for the same reason avatars are:
        -- at this size a bucket is a second system to configure, secure and pay
        -- for in exchange for nothing. Capped hard in the browser first.
        image        bytea,
        image_mime   text,
        created_at   timestamptz NOT NULL DEFAULT now()
      )
    `);

    // Somebody may only say they are coming to a given session once.
    await pool.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS wharf_replies_coming_idx
      ON wharf_replies (question_id, member_id, coalesce(session, DATE '1970-01-01'))
      WHERE kind = 'coming'
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS wharf_replies_question_idx
      ON wharf_replies (question_id, created_at)
    `);

    // What the coach asked back about a question already on the board, kept so
    // the lane it justifies can show its reason. Nullable: most questions have
    // never been through it, and that is not the same as "it had nothing to
    // say" — a blank reason must not read as an endorsement.
    await pool.query(`ALTER TABLE wharf_questions ADD COLUMN IF NOT EXISTS coach_ask text`);

    // The sentence as it was first written, kept from the first edit onward.
    // Two jobs: /wharf claims the questions on it are "原样放在这儿，一个字没改",
    // so an edited one has to be able to say otherwise — and the sign-up sync
    // below matches against this to know it has already seen that topic.
    await pool.query(`ALTER TABLE wharf_questions ADD COLUMN IF NOT EXISTS original_text text`);

    // ★ "Somebody else asked this too." Set by hand from /admin, never by a
    // rule: whether two sentences are the same question is a judgement, and a
    // wrong automatic merge would put a person's name under words they did not
    // write. Nothing is deleted — the row stays, /wharf shows it as one more
    // name under the kept question, and clearing the column undoes it.
    // Always points at a row that is not itself merged (see mergeQuestions).
    await pool.query(
      `ALTER TABLE wharf_questions ADD COLUMN IF NOT EXISTS merged_into bigint REFERENCES wharf_questions(id) ON DELETE SET NULL`,
    );

    // ★ One row per day, holding a count and nothing else.
    //
    // This is the only thing standing between a stranger and this site's
    // DeepSeek balance, so it lives in Postgres rather than in memory: the
    // per-member rate limiter resets to zero on every redeploy, and a spend cap
    // you can reset by waiting for a deploy is not a spend cap.
    //
    // Deliberately no member id and no text. The point is to bound spending,
    // not to build a record of who typed what.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS coach_budget (
        day date PRIMARY KEY,
        calls integer NOT NULL DEFAULT 0
      )
    `);

    // A deck someone is presenting in the room, and the pages of it.
    //
    // `current_index` is the whole point: it is what every phone in the room
    // reads to know which page to be on. It lives here rather than only in
    // memory so that a viewer joining late, reconnecting after the tunnel on
    // the way in, or arriving after a redeploy lands on the page the room is
    // actually looking at.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS decks (
        code           text PRIMARY KEY,
        title          text,
        -- What separates the one person who can turn the page from the room.
        presenter_key  text NOT NULL,
        current_index  integer NOT NULL DEFAULT 0,
        created_at     timestamptz NOT NULL DEFAULT now(),
        updated_at     timestamptz NOT NULL DEFAULT now()
      )
    `);

    // Pages, in the row like every other image on this site. Same reasoning as
    // the Wharf's pictures: at a few hundred kilobytes a page, object storage
    // is a second system to configure, secure and pay for in exchange for
    // nothing. The browser shrinks each page before it is ever uploaded.
    // Bumped whenever a deck is thrown away and rebuilt. Slide URLs repeat
    // (`/slide/0` is always the first page) and are served `immutable`, so
    // without this a presenter who uploaded the wrong deck and re-uploaded
    // would have every phone that had already loaded page one keep showing it.
    // A wrong slide that nobody can tell is wrong is the worst failure this
    // feature has, and it is invisible from the presenter's own screen.
    await pool.query(`ALTER TABLE decks ADD COLUMN IF NOT EXISTS rev integer NOT NULL DEFAULT 0`);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS deck_slides (
        code       text NOT NULL REFERENCES decks(code) ON DELETE CASCADE,
        idx        integer NOT NULL,
        image      bytea NOT NULL,
        image_mime text NOT NULL,
        PRIMARY KEY (code, idx)
      )
    `);

    // The words on a PDF page, read in the browser while the page is turned
    // into a picture (2026-11-19). Only the speaker brief's AI read uses it;
    // an image upload has none. Goes when the deck goes.
    await pool.query(`ALTER TABLE deck_slides ADD COLUMN IF NOT EXISTS text text`);

    // ── Check-ins ────────────────────────────────────────────────────
    // Who was actually in the room, one row per person per session. This is
    // the only attendance record on the site: `signups.sessions` says who
    // meant to come, this says who tapped their name on the day.
    //
    // `on_wall` is the person's own answer at check-in to "may today's page
    // show your name?". It is asked every time, because the answer is about
    // one morning, not about them.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS checkins (
        id          bigserial PRIMARY KEY,
        session     date NOT NULL,
        signup_id   bigint NOT NULL REFERENCES signups(id) ON DELETE CASCADE,
        on_wall     boolean NOT NULL DEFAULT true,
        -- 'qr' from the code in the room, 'walk-in' via the form for people
        -- who never signed up, 'admin' when the organiser ticked them.
        source      text NOT NULL,
        created_at  timestamptz NOT NULL DEFAULT now()
      )
    `);

    // Tapping twice is one attendance. The same one-row-per-person-per-session
    // shape as `wharf_replies_coming_idx`.
    await pool.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS checkins_session_signup_idx
      ON checkins (session, signup_id)
    `);

    // ── Feedback ─────────────────────────────────────────────────────
    // What people thought of one morning, handed in afterwards. The other
    // three session tables say who meant to come, who came, and what they
    // wanted to ask; this is the only one that says whether it was any good.
    //
    // Anonymous by design — `name` is optional and nothing links a row to a
    // signup. The site already knows who was in the room from `checkins`;
    // asking again here would buy an attribution nobody wants at the cost of
    // the honesty the form exists for. Someone who wants to be followed up
    // writes their name in the last box.
    //
    // Both answerable questions are nullable, and null means "skipped" rather
    // than zero. See `summarise` in `feedback.ts`: a skipped rating counted as
    // a zero is a wrong average that still looks like an average.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS feedback (
        id         bigserial PRIMARY KEY,
        session    date NOT NULL,
        rating     smallint,
        recommend  text,
        best       text,
        better     text,
        name       text,
        lang       text,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    // Added after the form had already been out for a session: somebody who
    // left a name but no way to reach them cannot be replied to, which is the
    // one reason the name box exists at all.
    await pool.query(`ALTER TABLE feedback ADD COLUMN IF NOT EXISTS wechat text`);

    // "Have James look at my business" (2026-11-19): an owner raising their
    // own hand at the end of a Thursday, so nothing is sold from the front.
    await pool.query(`ALTER TABLE feedback ADD COLUMN IF NOT EXISTS wants_call boolean NOT NULL DEFAULT false`);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS feedback_session_idx ON feedback (session)
    `);

    // One drink pre-ordered for one session (`/order`, rules in `order.ts`).
    //
    // `item_label` and `price_cents` are a copy of the menu at the moment of
    // ordering, not a lookup: the menu is replaced wholesale when the venue
    // changes, and an old order must still say what was ordered and what it
    // cost. Not tied to `signups`: the person at the counter is whoever typed
    // the name, and a drink needs no account.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS drink_orders (
        id          bigserial PRIMARY KEY,
        session     date NOT NULL,
        name        text NOT NULL,
        wechat      text,
        item_id     text NOT NULL,
        item_label  text NOT NULL,
        size        text,
        price_cents integer NOT NULL,
        note        text,
        lang        text,
        created_at  timestamptz NOT NULL DEFAULT now(),
        updated_at  timestamptz NOT NULL DEFAULT now()
      )
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS drink_orders_session_idx ON drink_orders (session)
    `);

    // This week's Q&A shortlist (session-questions.ts): pasted in by the
    // organiser after the vote in the group, shown on /go. One row per session.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS session_questions (
        session    date PRIMARY KEY,
        questions  jsonb NOT NULL DEFAULT '[]'::jsonb,
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    // ── /play's weekly board (game/points.ts) ──────────────────────────
    // One row per point earned, so the board is a sum and every total can be
    // explained line by line. The unique key is the idempotency: a retried
    // request inserts nothing. `week` is the Monday it counts towards; nothing
    // is ever deleted — last week's rows are how last week's winner is known.
    // Game-only by decision (James, 2026-09-28): nothing reads this outside /play.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS play_points (
        id          bigserial PRIMARY KEY,
        week        date NOT NULL,
        player      text NOT NULL,
        name        text,
        slug        text,
        guest       int[],
        reason      text NOT NULL,
        ref         text NOT NULL,
        points      int NOT NULL,
        created_at  timestamptz NOT NULL DEFAULT now(),
        UNIQUE (week, player, reason, ref)
      )
    `);
    await pool.query(`CREATE INDEX IF NOT EXISTS play_points_week_idx ON play_points (week)`);

    // ── Photos people upload on /sessions/<date> (session-photos.ts) ───
    // In the row, like avatars: no bucket, no second supplier. `status` starts
    // at 'pending' and nothing reads a pending photo except /admin — the
    // public list and the image route both filter on 'approved'. A rejected
    // photo keeps its row (so the queue's history adds up) but loses its bytes.
    // Only JPEG is ever stored, metadata stripped, so there is no mime column.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS session_photos (
        id          bigserial PRIMARY KEY,
        session     date NOT NULL,
        image       bytea,
        width       int NOT NULL,
        height      int NOT NULL,
        size        int NOT NULL,
        status      text NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'approved', 'rejected')),
        created_at  timestamptz NOT NULL DEFAULT now(),
        reviewed_at timestamptz
      )
    `);
    await pool.query(`CREATE INDEX IF NOT EXISTS session_photos_session_idx ON session_photos (session, status)`);

    // ── Logins (2026-10-11) ───────────────────────────────────────────
    // One row each time a browser comes to be recognised as somebody, by how.
    // Only ever counted, on /admin: until this existed nobody could say how
    // much WeChat login was used, because QR codes are deleted after a day.
    // `signup_id` is null where the route only knows a card (a claim).
    await pool.query(`
      CREATE TABLE IF NOT EXISTS login_events (
        id         bigserial PRIMARY KEY,
        method     text NOT NULL,
        signup_id  bigint,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await pool.query(`CREATE INDEX IF NOT EXISTS login_events_created_idx ON login_events (created_at)`);

    // ── The paid class (2026-10-12, course.ts) ────────────────────────
    // One row per person per class. Paid by bank transfer, so `status` is
    // set by hand on /admin once the money is seen: pending → paid, or
    // cancelled. `waitlist` is anyone who signed up after the cap was full.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS course_orders (
        id          bigserial PRIMARY KEY,
        course      text NOT NULL,
        signup_id   bigint,
        name        text NOT NULL,
        wechat      text NOT NULL,
        industry    text,
        biz_focus   text[] NOT NULL DEFAULT '{}',
        note        text,
        ref         text NOT NULL UNIQUE,
        status      text NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'paid', 'cancelled', 'waitlist')),
        created_at  timestamptz NOT NULL DEFAULT now(),
        paid_at     timestamptz
      )
    `);
    await pool.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS course_orders_person_idx
      ON course_orders (course, lower(regexp_replace(wechat, '\\s+', '', 'g')))
    `);
    // When the person tapped "I've transferred" (2026-10-12). Only their word
    // for it: "paid" is still set by hand on /admin once the money shows up.
    await pool.query(`ALTER TABLE course_orders ADD COLUMN IF NOT EXISTS claimed_at timestamptz`);
    // The Checkout page opened for a 共创会员 bought by card (2026-11-02,
    // course.ts MEMBERSHIP). Classes paid by transfer leave it NULL.
    await pool.query(`ALTER TABLE course_orders ADD COLUMN IF NOT EXISTS stripe_session text`);
    // In the room or online (2026-12-02, same price). NULL on orders from
    // before the question existed and on memberships.
    await pool.query(`ALTER TABLE course_orders ADD COLUMN IF NOT EXISTS attend text`);
    // The yearly subscription behind a membership (2026-11-02): each paid
    // renewal finds its order by this and moves paid_at on a year.
    await pool.query(`ALTER TABLE course_orders ADD COLUMN IF NOT EXISTS stripe_subscription text`);

    // ── The organiser's notes on people (2026-10-13, person-profile.ts) ──
    // Read only by /admin pages. Kept off `signups` so nothing in the signup
    // flow, which rewrites that row, can ever touch them. `mergeSignups`
    // carries both tables across before it deletes a row, because the
    // cascade below would otherwise drop them silently.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS person_profiles (
        signup_id   bigint PRIMARY KEY REFERENCES signups(id) ON DELETE CASCADE,
        roles       text[] NOT NULL DEFAULT '{}',
        level       smallint CHECK (level BETWEEN 1 AND 4),
        industry    text,
        tags        text[] NOT NULL DEFAULT '{}',
        resources   text[] NOT NULL DEFAULT '{}',
        note        text,
        updated_at  timestamptz NOT NULL DEFAULT now()
      )
    `);
    // One line per person per morning: "showed the X demo", "looking for a co-founder".
    await pool.query(`
      CREATE TABLE IF NOT EXISTS person_session_notes (
        signup_id   bigint NOT NULL REFERENCES signups(id) ON DELETE CASCADE,
        session     date NOT NULL,
        note        text NOT NULL,
        updated_at  timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (signup_id, session)
      )
    `);

    // ── Thursday's opening shares (2026-10-15) ──────────────────────
    // What someone offered to share at the start, and the 2–3 the organiser
    // picked for a morning. Picks are per session, so last week's do not
    // carry over; `position` keeps the order they will speak in.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS share_topic text`);
    // What they will order at the venue that morning (2026-10-15): a drink id
    // from the menu, or "food". Keyed by session so next week's is separate.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS venue_pledges jsonb NOT NULL DEFAULT '{}'::jsonb`);
    // What they bring to a Build Tuesday (2026-11-01): need / project / help,
    // keyed by session like venue_pledges, so the cases can be lined up.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS tuesday_bring jsonb NOT NULL DEFAULT '{}'::jsonb`);
    // The person's display name in the WeChat group, for sign-ups made by the
    // group bot (2026-11-18, bot-signup.ts). Its own column, never `wechat`:
    // a display name is not something anyone can be found or added by.
    await pool.query(`ALTER TABLE signups ADD COLUMN IF NOT EXISTS wechat_name text`);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS session_shares (
        session     date NOT NULL,
        signup_id   bigint NOT NULL REFERENCES signups(id) ON DELETE CASCADE,
        position    int NOT NULL DEFAULT 0,
        created_at  timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (session, signup_id)
      )
    `);

    // ── A picked speaker hands in their talk (2026-11-19, speak.ts) ─────
    // The four answers, the AI read of them, and the phone-follow room their
    // slides live in, all on the pick itself: unpick someone and it goes with
    // them. `deck_key` is kept beside `deck_code` because room codes are only
    // four digits and are reused once a room is closed — a code alone could
    // later name somebody else's room.
    await pool.query(`ALTER TABLE session_shares ADD COLUMN IF NOT EXISTS deck_code text`);
    await pool.query(`ALTER TABLE session_shares ADD COLUMN IF NOT EXISTS deck_key text`);
    await pool.query(`ALTER TABLE session_shares ADD COLUMN IF NOT EXISTS brief jsonb`);
    await pool.query(`ALTER TABLE session_shares ADD COLUMN IF NOT EXISTS brief_at timestamptz`);
    await pool.query(`ALTER TABLE session_shares ADD COLUMN IF NOT EXISTS review jsonb`);
    await pool.query(`ALTER TABLE session_shares ADD COLUMN IF NOT EXISTS reviewed_at timestamptz`);
    // How many AI reads this speaker has had for this morning; capped in SQL
    // (SPEAKER_REVIEW_SQL in speak.ts).
    await pool.query(`ALTER TABLE session_shares ADD COLUMN IF NOT EXISTS review_count int NOT NULL DEFAULT 0`);
    // The week's theme, as voted in the group. One line per Thursday.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS session_themes (
        session     date PRIMARY KEY,
        theme       text NOT NULL,
        updated_at  timestamptz NOT NULL DEFAULT now()
      )
    `);
    // The site-wide daily cap on speaker reads, apart from the ask box's
    // (coach_budget) so neither can use up the other. A count and nothing else.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS review_budget (
        day date PRIMARY KEY,
        calls integer NOT NULL DEFAULT 0
      )
    `);

    // ── The dinner after a Thursday (2026-10-15, dinner.ts) ──────────
    // One row per person per Thursday: the dish, the reference they pay
    // against, and where the seat stands. pending and paid hold a seat;
    // waitlist and cancelled do not. "paid" is set by hand on /admin.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS dinner_orders (
        id          bigserial PRIMARY KEY,
        session     date NOT NULL,
        signup_id   bigint NOT NULL REFERENCES signups(id) ON DELETE CASCADE,
        dish        text NOT NULL,
        ref         text NOT NULL UNIQUE,
        status      text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled', 'waitlist')),
        created_at  timestamptz NOT NULL DEFAULT now(),
        claimed_at  timestamptz,
        paid_at     timestamptz,
        UNIQUE (session, signup_id)
      )
    `);

    // ── Build Tuesday's fee (2026-10-14, tuesday-fee.ts) ─────────────
    // One row per person per paid Tuesday: the reference they transfer
    // against, and whether it has arrived. "paid" is set by hand on /admin,
    // like the class; "waived" is the organiser letting it go.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS session_fees (
        id          bigserial PRIMARY KEY,
        session     date NOT NULL,
        signup_id   bigint NOT NULL REFERENCES signups(id) ON DELETE CASCADE,
        ref         text NOT NULL UNIQUE,
        status      text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'waived')),
        created_at  timestamptz NOT NULL DEFAULT now(),
        claimed_at  timestamptz,
        paid_at     timestamptz,
        UNIQUE (session, signup_id)
      )
    `);

    // ── Card payment for Tuesdays and dinners (2026-10-19, stripe-pay.ts) ──
    // hold_until: when an unpaid place goes back on offer. NULL means no
    // deadline — every row from the bank-transfer days, so nobody who signed
    // up before card payment started can lose a place to it.
    // stripe_session: the Checkout page opened for this row, reused while it
    // is still open so one place can never be paid for twice.
    await pool.query(`ALTER TABLE session_fees ADD COLUMN IF NOT EXISTS hold_until timestamptz`);
    await pool.query(`ALTER TABLE session_fees ADD COLUMN IF NOT EXISTS stripe_session text`);
    // What this Tuesday takes the place of, given up only once it is paid
    // (2026-10-19): the session someone moved from, and that week's Thursday.
    // Until then they keep both, so an unpaid hold that lapses costs nothing.
    await pool.query(`ALTER TABLE session_fees ADD COLUMN IF NOT EXISTS replaces date[] NOT NULL DEFAULT '{}'`);
    // Who settled a paid fee (2026-11-02): 'card' when Stripe confirmed it,
    // 'admin' or 'helper' when someone tapped "mark paid" at the desk. A hand
    // mark used to look exactly like a card payment, so the books could not
    // tell which ones to check against a transfer. Rows paid before this
    // column existed have it NULL; readers infer it (a Checkout session means
    // card), because schema init only runs idempotent DDL.
    await pool.query(`ALTER TABLE session_fees ADD COLUMN IF NOT EXISTS paid_via text`);
    await pool.query(`ALTER TABLE dinner_orders ADD COLUMN IF NOT EXISTS hold_until timestamptz`);
    await pool.query(`ALTER TABLE dinner_orders ADD COLUMN IF NOT EXISTS stripe_session text`);

    // ── The class workbook (2026-10-24, class-kit.ts) ──────────────────
    // What people hand in on the day of the paid class: the three-line card
    // and the spec they wrote. `payload` is exactly the known fields of that
    // form (parseKitSubmission). The business profile and industry pack are
    // never sent here, so there is no kind for them.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS course_kit (
        id          bigserial PRIMARY KEY,
        course      text NOT NULL,
        kind        text NOT NULL CHECK (kind IN ('card', 'spec')),
        payload     jsonb NOT NULL,
        name        text,
        wechat      text,
        created_at  timestamptz NOT NULL DEFAULT now()
      )
    `);
    await pool.query(`CREATE INDEX IF NOT EXISTS course_kit_course_idx ON course_kit (course, kind)`);

    // ── A work's progress (2026-11-02, progress.ts) ──────────────────
    // Dated entries written by the organiser; public only once confirmed
    // (the maker agreed to that line being shown). Keyed by the maker and the
    // work's title hash, not an asset id: saving a card re-inserts its assets.
    // Goes with the card: deleting the member deletes the record.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS work_progress (
        id            bigserial PRIMARY KEY,
        member_id     bigint NOT NULL REFERENCES members(id) ON DELETE CASCADE,
        work_hash     text NOT NULL,
        happened_on   date NOT NULL,
        kind          text NOT NULL CHECK (kind IN ('tuesday', 'launch', 'users', 'revenue', 'credential', 'note')),
        title         text NOT NULL,
        detail        text,
        proof_url     text,
        confirmed_at  timestamptz,
        created_at    timestamptz NOT NULL DEFAULT now()
      )
    `);
    await pool.query(`CREATE INDEX IF NOT EXISTS work_progress_work_idx ON work_progress (member_id, work_hash)`);

    // ── Roles handed out by the organiser (2026-11-02, person-roles.ts) ──
    // 共建者 (builder) and 导师团 (mentor), one row per person per role. A
    // mentor comes to Build Tuesday free (`isTuesdayFree`).
    await pool.query(`
      CREATE TABLE IF NOT EXISTS person_roles (
        signup_id   bigint NOT NULL REFERENCES signups(id) ON DELETE CASCADE,
        role        text NOT NULL CHECK (role IN ('builder', 'mentor', 'volunteer')),
        note        text,
        created_at  timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (signup_id, role)
      )
    `);
    // 志愿者 (2026-11-02): helps run the day, free on Tuesdays like a mentor.
    // Older databases have the two-role check: replace it, in one statement so
    // it is atomic. Safe to repeat; the table is a few dozen rows.
    // 助理 (assistant, 2026-11-02): a member of the team who signs in at
    // /staff with WeChat and gets the assistant's permissions (permissions.ts).
    // Not a community role: never shown on a public card, not free on Tuesdays.
    await pool.query(
      `ALTER TABLE person_roles DROP CONSTRAINT IF EXISTS person_roles_role_check, ADD CONSTRAINT person_roles_role_check CHECK (role IN ('builder', 'mentor', 'volunteer', 'assistant'))`,
    );

    // ── The ticketed trial Thursdays (2026-12-04, trial.ts) ──────────
    // What the organiser types in by hand for each of the four: tickets per
    // outside platform, refunds, the hand count of the room, how many lines
    // went into the need ledger, the review, and who was on the door. NULL
    // counts mean "not entered yet", never zero. Everything else on
    // /admin/trial is counted from checkins, feedback and the /admin/tag notes.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS trial_sessions (
        session             date PRIMARY KEY,
        tickets_humanitix   integer CHECK (tickets_humanitix >= 0),
        tickets_luma        integer CHECK (tickets_luma >= 0),
        tickets_eventbrite  integer CHECK (tickets_eventbrite >= 0),
        tickets_other       integer CHECK (tickets_other >= 0),
        refunds             integer CHECK (refunds >= 0),
        headcount           integer CHECK (headcount >= 0),
        needs_logged        integer CHECK (needs_logged >= 0),
        review_note         text,
        volunteer_ids       bigint[] NOT NULL DEFAULT '{}',
        updated_at          timestamptz NOT NULL DEFAULT now()
      )
    `);
  })().catch((error) => {
    // Clear the cache so a transient failure (database still booting) is
    // retried on the next request instead of being remembered forever.
    store.schemaReady = undefined;
    throw error;
  });

  return store.schemaReady;
}

export type SignupInput = {
  name: string;
  email: string | null;
  wechat: string | null;
  building: string | null;
  demoIntent: string | null;
  topic: string | null;
  firstSession: string | null;
  source: string | null;
  /** Other times this person could make. Whitelisted by the route. */
  availability: string[];
  /** Models they use, `intl_*` / `cn_*`. Whitelisted by the route. Empty = unanswered. */
  aiModels: string[];
  /** Monthly AI spend band. Whitelisted by the route. Null = unanswered. */
  aiSpend: string | null;
  /** Why they are coming to `firstSession`. Whitelisted by the route. Null = unanswered. */
  purpose: string | null;
  /**
   * How familiar with AI, and which industry. Whitelisted by the route.
   * Null = unanswered. Optional so every caller that predates them (the
   * check-in desk, the e2e scripts) keeps compiling and stores nothing.
   */
  aiLevel?: string | null;
  industry?: string | null;
  lang: string;
  /** Turnstile verdict for this submission: verified / skipped / unavailable. */
  botCheck: string;
  /**
   * `firstSession` was full (`capacity.ts`): record it on the waitlist instead
   * of in `sessions`. Omitted everywhere but the signup route, so a walk-in
   * checked in at the door is never waitlisted.
   */
  waitlisted?: boolean;
};

/**
 * Inserts a signup, or updates the existing row when we already know this
 * person. Re-submitting is treated as "I changed my details", never an error —
 * an error here would just make someone think they failed to sign up.
 *
 * Identity is "email or WeChat ID, whichever we have": the Chinese form asks
 * for a WeChat ID and the English one for an email, and either may be the only
 * thing present.
 *
 * This is a lookup followed by an update rather than an upsert, because
 * Postgres cannot express "conflict on whichever of these two columns is
 * non-null". The previous version picked the ON CONFLICT target from the
 * *submission* — and got it wrong whenever the submission carried an email the
 * stored row did not have. The insert then fell through to the WeChat unique
 * index and raised 23505, which surfaced as a 500 and lost the signup. That is
 * the exact path of "signed up for week one with only a WeChat ID, came back
 * for week two and filled the optional email in this time", and it failed
 * permanently: every retry took the same branch.
 */
export async function saveSignup(input: SignupInput): Promise<string> {
  return (await saveSignupWithResult(input)).id;
}

/**
 * `saveSignup`, plus whether the profile on file was allowed to change.
 *
 * ★ `profileUpdated` is false when the signup matched an existing row by email
 * or WeChat ID but the name is somebody else's (`sameSignupName`). The route
 * then must not publish a card either. The session is still recorded — being
 * put down for a Thursday is the one thing a stranger can do with only a
 * WeChat ID, and it harms nobody.
 */
export async function saveSignupWithResult(input: SignupInput): Promise<{ id: string; profileUpdated: boolean; exactName: boolean }> {
  await ensureSchema();

  const pool = getPool();

  // Two rows can match when the same person once signed up through each form
  // and left a different identifier each time; more when former WeChat values
  // (wechat_former) are counted too. Every exact match is kept, since the
  // unique-index guard below needs all of them.
  const matched = await pool.query<{ id: string; name: string; email: string | null; wechat: string | null; booked: boolean; former_only: boolean }>(
    `SELECT id::text AS id, name, email, wechat,
            ($3::date IS NOT NULL AND $3::date = ANY(sessions)) AS booked,
            -- Matched on nothing but a value this person used to go by.
            NOT (($1::text IS NOT NULL AND lower(email) = lower($1))
                 OR ($2::text IS NOT NULL AND lower(wechat) = lower($2))) AS former_only
       FROM signups
      WHERE ($1::text IS NOT NULL AND lower(email) = lower($1))
         OR ($2::text IS NOT NULL AND lower(wechat) = lower($2))
         OR ($2::text IS NOT NULL AND EXISTS (SELECT 1 FROM unnest(wechat_former) AS f WHERE lower(f) = lower($2)))
      -- Exact matches first, so a row holding this email or WeChat ID right now
      -- can never be crowded out by rows that only used to go by it — the
      -- unique-index guard below (takenByAnother) has to see those.
      ORDER BY former_only, id
      LIMIT 6`,
    [input.email, input.wechat, input.firstSession],
  );

  // A former value is often a nickname, and two people can share one. It only
  // counts as the same person when the name agrees too; otherwise this is
  // somebody new, and gets a row of their own.
  const existing = {
    rows: matched.rows.filter((row) => !row.former_only || sameSignupName(input.name, row.name)),
  };

  // The row whose name agrees, when several match — someone signing up with a
  // nickname that has since been corrected off their row and now belongs to
  // somebody else must land on their own row, not the other person's
  // (2026-09-28). Otherwise the first, as before.
  const target = existing.rows.find((row) => sameSignupName(input.name, row.name)) ?? existing.rows[0];

  if (!target) {
    const inserted = await pool.query<{ id: string }>(
      `INSERT INTO signups (name, email, wechat, building, demo_intent, first_session, source, lang, bot_check, topic, availability, ai_models, ai_spend, ai_level, industry, sessions, purposes, waitlist, waitlist_since)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $16, $17,
               CASE WHEN $6::date IS NULL OR $15::boolean THEN '{}'::date[] ELSE ARRAY[$6::date] END,
               -- Only recorded against a session: an answer to "why are you
               -- coming" means nothing without the morning it is about.
               CASE WHEN $6::date IS NULL OR $14::text IS NULL THEN '{}'::jsonb
                    ELSE jsonb_build_object($6::text, $14::text) END,
               CASE WHEN $6::date IS NOT NULL AND $15::boolean THEN ARRAY[$6::date] ELSE '{}'::date[] END,
               CASE WHEN $6::date IS NOT NULL AND $15::boolean THEN jsonb_build_object($6::date::text, now()) ELSE '{}'::jsonb END)
       RETURNING id::text AS id`,
      [
        input.name,
        input.email,
        input.wechat,
        input.building,
        input.demoIntent,
        input.firstSession,
        input.source,
        input.lang,
        input.botCheck,
        input.topic,
        input.availability,
        input.aiModels,
        input.aiSpend,
        input.purpose,
        input.waitlisted === true,
        // Appended as $16 / $17 so none of the numbered parameters above move.
        input.aiLevel ?? null,
        input.industry ?? null,
      ],
    );

    return { id: inserted.rows[0].id, profileUpdated: true, exactName: true };
  }

  const trusted = sameSignupName(input.name, target.name);

  /**
   * True when some *other* matched row already holds this identifier.
   *
   * Writing it onto the target row would violate that column's unique index,
   * which is the failure this function exists to avoid. Skipping the write
   * leaves the two rows as they were — a duplicate that predates this
   * submission — but records the signup instead of throwing it away.
   */
  const takenByAnother = (value: string | null, column: "email" | "wechat") =>
    value !== null &&
    existing.rows.some(
      (row) => row.id !== target.id && row[column]?.toLowerCase() === value.toLowerCase(),
    );

  await pool.query(
    `UPDATE signups SET
       name          = $2,
       email         = COALESCE($3, email),
       wechat        = COALESCE($4, wechat),
       building      = COALESCE($5, building),
       -- COALESCE since 2026-10-05: the routed form only asks builders, and
       -- has no default, so most re-signups send nothing here — which must
       -- not wipe an earlier "yes".
       demo_intent   = COALESCE($6, demo_intent),
       -- COALESCE, so submitting the compact returning-visitor form without
       -- retyping anything does not wipe what they wrote last time.
       topic         = COALESCE($11, topic),
       first_session = $7,
       -- Union, not replace: signing up for week three must not erase weeks one
       -- and two. DISTINCT keeps a re-submission for the same week idempotent.
       sessions      = ARRAY(
                         SELECT DISTINCT unnest(
                           sessions || CASE WHEN $7::date IS NULL OR $16::boolean OR $17::boolean THEN '{}'::date[] ELSE ARRAY[$7::date] END
                         )
                         ORDER BY 1
                       ),
       -- Waitlisted: add it here instead. Booked — here, or already on this
       -- person's other row ($17, bookedOnAnother in capacity.ts) — take it off,
       -- so a stale waitlist entry never outlives the place it was waiting for.
       waitlist      = CASE
                         WHEN $7::date IS NULL THEN waitlist
                         WHEN $16::boolean AND NOT $17::boolean
                           THEN ARRAY(SELECT DISTINCT unnest(waitlist || ARRAY[$7::date]) ORDER BY 1)
                         ELSE array_remove(waitlist, $7::date)
                       END,
       -- Same three cases. Already waiting keeps its original time, so
       -- submitting the form again never sends anyone to the back of the queue.
       waitlist_since = CASE
                         WHEN $7::date IS NULL THEN waitlist_since
                         WHEN $16::boolean AND NOT $17::boolean
                           THEN waitlist_since || jsonb_build_object($7::date::text,
                                  COALESCE(waitlist_since -> ($7::date::text), to_jsonb(now())))
                         ELSE waitlist_since - ($7::date::text)
                       END,
       source        = COALESCE($8, source),
       -- Replace rather than union: unlike sessions, this is a current
       -- preference and someone whose Saturdays stopped working must be able
       -- to say so. An empty submission leaves it alone, so the compact
       -- returning-visitor form does not silently wipe an earlier answer.
       availability  = CASE WHEN cardinality($12::text[]) = 0
                            THEN availability ELSE $12::text[] END,
       -- Same shape as availability, and for the same reason: replace, because
       -- someone who stopped using a model must be able to untick it, but leave
       -- an earlier answer alone when nothing was ticked this time, so the
       -- compact returning-visitor form does not silently wipe it.
       ai_models     = CASE WHEN cardinality($13::text[]) = 0
                            THEN ai_models ELSE $13::text[] END,
       ai_spend      = COALESCE($14, ai_spend),
       -- COALESCE like ai_spend: a stale page or a skipped question sends
       -- nothing, and that must not wipe an earlier answer.
       ai_level      = COALESCE($18, ai_level),
       industry      = COALESCE($19, industry),
       -- Merge, keyed by session: this week's answer is added or corrected,
       -- earlier weeks are left exactly as they were.
       purposes      = CASE WHEN $7::date IS NULL OR $15::text IS NULL THEN purposes
                            ELSE purposes || jsonb_build_object($7::text, $15::text) END,
       lang          = $9,
       bot_check     = $10,
       updated_at    = now()
     WHERE id = $1`,
    [
      target.id,
      // Untrusted: keep who they are on file; nothing about them is rewritten.
      trusted ? input.name : target.name,
      !trusted || takenByAnother(input.email, "email") ? null : input.email,
      !trusted || takenByAnother(input.wechat, "wechat") ? null : input.wechat,
      trusted ? input.building : null,
      input.demoIntent,
      input.firstSession,
      input.source,
      input.lang,
      input.botCheck,
      trusted ? input.topic : null,
      input.availability,
      input.aiModels,
      input.aiSpend,
      input.purpose,
      input.waitlisted === true,
      bookedOnAnother(target.id, existing.rows),
      // Who this person is, so gated on the name the way building and topic
      // are: someone typing another person's WeChat ID cannot rewrite them.
      trusted ? (input.aiLevel ?? null) : null,
      trusted ? (input.industry ?? null) : null,
    ],
  );

  return { id: target.id, profileUpdated: trusted, exactName: exactSignupName(input.name, target.name) };
}

/**
 * How many signups a session already has, and whether this person is one of
 * them — the two inputs `admission` in `capacity.ts` needs.
 *
 * The count is exactly the one /admin shows (`sessions` contains the date), and
 * "this person" is matched the way `saveSignup` merges: same email or same
 * WeChat ID, ignoring case.
 */
export async function sessionHeadcount(
  session: string,
  email: string | null,
  wechat: string | null,
): Promise<{ count: number; alreadyIn: boolean }> {
  await ensureSchema();
  await releaseExpiredHolds();

  const result = await getPool().query<{ count: string; already: boolean }>(
    `SELECT count(*)::text AS count,
            coalesce(bool_or(
              ($2::text IS NOT NULL AND lower(email) = lower($2)) OR
              ($3::text IS NOT NULL AND lower(wechat) = lower($3)) OR
              ($3::text IS NOT NULL AND EXISTS (SELECT 1 FROM unnest(wechat_former) AS f WHERE lower(f) = lower($3)))
            ), false) AS already
       FROM signups
      WHERE $1::date = ANY(sessions)`,
    [session, email, wechat],
  );

  return { count: Number(result.rows[0]?.count ?? 0), alreadyIn: result.rows[0]?.already ?? false };
}

/**
 * A sign-up from the WeChat group bot when all it knows is a display name
 * (2026-11-18, bot-signup.ts). No email, no WeChat ID: the person is matched
 * to an earlier row with the same display name (`findBotRow`), and a repeat
 * for a session they already hold changes nothing (`botAlready`), unless they
 * were waiting and there is room now.
 *
 * One transaction under an advisory lock on the display name, so two messages
 * sent a moment apart cannot both insert a row for the same person.
 */
export async function saveBotSignup(input: {
  name: string;
  wechatName: string;
  session: string;
  waitlisted: boolean;
  botCheck: string;
}): Promise<{ id: string; already: "booked" | "waitlisted" | null; contactRow: boolean }> {
  await ensureSchema();

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    try {
      await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [`bot-signup:${botNameKey(input.wechatName)}`]);

      // Every row that carries a group display name: bot-only rows, and rows
      // with contact details that got one (a merged bot row, or a bot sign-up
      // made with a WeChat ID).
      const rows = await client.query<{ id: string; wechat_name: string | null; sessions: string[]; waitlist: string[]; has_contact: boolean }>(
        `SELECT id::text AS id, wechat_name,
                ARRAY(SELECT to_char(d, 'YYYY-MM-DD') FROM unnest(sessions) AS d) AS sessions,
                ARRAY(SELECT to_char(d, 'YYYY-MM-DD') FROM unnest(waitlist) AS d) AS waitlist,
                (email IS NOT NULL OR wechat IS NOT NULL) AS has_contact
           FROM signups
          WHERE wechat_name IS NOT NULL
          ORDER BY id`,
      );
      // Only a bot-only row is ever written to on a display name. A row with
      // contact details is only read: if it already holds the session, the
      // answer is "already" (so a merge does not end in a second booking),
      // and nothing about that row is changed or handed back.
      const botOnly = rows.rows.filter((candidate) => !candidate.has_contact);
      const contact = rows.rows.filter((candidate) => candidate.has_contact);
      const row = findBotRow(botOnly, input.wechatName, input.session);
      if (!botAlready(row, input.session)) {
        const held = findBotRow(contact, input.wechatName, input.session);
        const heldState = botAlready(held, input.session);
        if (held && heldState) {
          await client.query("COMMIT");
          return { id: held.id, already: heldState, contactRow: true };
        }
      }
      let already = botAlready(row, input.session);
      // Waiting, and there is room now: moved in, as a repeat of the signup
      // form does (it recomputes admission on every submit).
      if (already === "waitlisted" && !input.waitlisted) already = null;

      let id: string;
      if (row && already) {
        id = row.id;
      } else if (row) {
        id = row.id;
        // Same three cases as `saveSignupWithResult`: booked goes into
        // `sessions` and off the waitlist; waitlisted keeps its first join time.
        await client.query(
          `UPDATE signups SET
             first_session  = $2::date,
             sessions       = CASE WHEN $3::boolean THEN sessions
                                   ELSE ARRAY(SELECT DISTINCT unnest(sessions || ARRAY[$2::date]) ORDER BY 1) END,
             waitlist       = CASE WHEN $3::boolean THEN ARRAY(SELECT DISTINCT unnest(waitlist || ARRAY[$2::date]) ORDER BY 1)
                                   ELSE array_remove(waitlist, $2::date) END,
             waitlist_since = CASE WHEN $3::boolean
                                   THEN waitlist_since || jsonb_build_object($2::date::text,
                                          COALESCE(waitlist_since -> ($2::date::text), to_jsonb(now())))
                                   ELSE waitlist_since - ($2::date::text) END,
             wechat_name    = $4,
             bot_check      = $5,
             updated_at     = now()
           WHERE id = $1::bigint`,
          [id, input.session, input.waitlisted, input.wechatName, input.botCheck],
        );
      } else {
        const inserted = await client.query<{ id: string }>(
          `INSERT INTO signups (name, email, wechat, wechat_name, first_session, source, lang, bot_check, sessions, waitlist, waitlist_since)
           VALUES ($1, NULL, NULL, $2, $3::date, $4, 'zh', $5,
                   CASE WHEN $6::boolean THEN '{}'::date[] ELSE ARRAY[$3::date] END,
                   CASE WHEN $6::boolean THEN ARRAY[$3::date] ELSE '{}'::date[] END,
                   CASE WHEN $6::boolean THEN jsonb_build_object($3::date::text, now()) ELSE '{}'::jsonb END)
           RETURNING id::text AS id`,
          [input.name, input.wechatName, input.session, BOT_SOURCE, input.botCheck, input.waitlisted],
        );
        id = inserted.rows[0].id;
      }

      await client.query("COMMIT");
      return { id, already, contactRow: false };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  } finally {
    client.release();
  }
}

/**
 * The row a signup with this email or WeChat ID would update, without writing
 * anything: an exact match, the one whose name agrees first (as
 * `saveSignupWithResult` picks it). For the bot, which has to know whether
 * someone may join an online Tuesday before it books them.
 */
export async function findSignupByContact(name: string, email: string | null, wechat: string | null): Promise<{ id: string; name: string } | null> {
  if (!email && !wechat) return null;
  await ensureSchema();
  // Matched like `saveSignupWithResult`, former WeChat values included.
  const result = await getPool().query<{ id: string; name: string; former_only: boolean }>(
    `SELECT id::text AS id, name,
            NOT (($1::text IS NOT NULL AND lower(email) = lower($1))
                 OR ($2::text IS NOT NULL AND lower(wechat) = lower($2))) AS former_only
       FROM signups
      WHERE ($1::text IS NOT NULL AND lower(email) = lower($1))
         OR ($2::text IS NOT NULL AND lower(wechat) = lower($2))
         OR ($2::text IS NOT NULL AND EXISTS (SELECT 1 FROM unnest(wechat_former) AS f WHERE lower(f) = lower($2)))
      ORDER BY former_only, id LIMIT 6`,
    [email, wechat],
  );
  const rows = result.rows.filter((row) => !row.former_only || sameSignupName(name, row.name));
  const row = rows.find((candidate) => sameSignupName(name, candidate.name)) ?? rows[0];
  return row ? { id: row.id, name: row.name } : null;
}

/**
 * Every row that carries a group display name, for the bot's cancel to find
 * the caller's own row (`findBotRow`, `cancellableByName`). Read-only.
 */
export async function listNamedSignups(): Promise<{ id: string; wechat_name: string | null; source: string | null; sessions: string[]; waitlist: string[]; has_contact: boolean }[]> {
  await ensureSchema();
  const result = await getPool().query<{ id: string; wechat_name: string | null; source: string | null; sessions: string[]; waitlist: string[]; has_contact: boolean }>(
    `SELECT id::text AS id, wechat_name, source,
            ARRAY(SELECT to_char(d, 'YYYY-MM-DD') FROM unnest(sessions) AS d) AS sessions,
            ARRAY(SELECT to_char(d, 'YYYY-MM-DD') FROM unnest(waitlist) AS d) AS waitlist,
            (email IS NOT NULL OR wechat IS NOT NULL) AS has_contact
       FROM signups
      WHERE wechat_name IS NOT NULL
      ORDER BY id`,
  );
  return result.rows;
}

/** One person's fee for one session, or null when there is none. */
export async function sessionFeeFor(signupId: string, session: string): Promise<{ status: "pending" | "paid" | "waived"; claimed: boolean } | null> {
  await ensureSchema();
  const result = await getPool().query<{ status: "pending" | "paid" | "waived"; claimed: boolean }>(
    `SELECT status, claimed_at IS NOT NULL AS claimed FROM session_fees WHERE signup_id = $1::bigint AND session = $2::date`,
    [signupId, session],
  );
  return result.rows[0] ?? null;
}

/** Records a person's group display name on their own row (bot sign-ups with contact details). */
export async function setWechatName(signupId: string, wechatName: string): Promise<void> {
  await ensureSchema();
  await getPool().query(`UPDATE signups SET wechat_name = $2 WHERE id = $1::bigint`, [signupId, wechatName]);
}

/** Signups per session, for marking full sessions on the form. Only dates that have any. */
export async function signupCountsBySession(): Promise<Map<string, number>> {
  await ensureSchema();
  await releaseExpiredHolds();

  const result = await getPool().query<{ session: string; count: string }>(
    `SELECT to_char(d, 'YYYY-MM-DD') AS session, count(*)::text AS count
       FROM signups, unnest(sessions) AS d
      WHERE d >= current_date - 1
      GROUP BY d`,
  );

  return new Map(result.rows.map((row) => [row.session, Number(row.count)]));
}

/**
 * Puts a signup's card on the wall, for someone who ticked the box asking for
 * exactly that.
 *
 * This exists because claiming was a two-gate funnel — find your card at
 * /claim, then publish it in the editor — and on 2026-08-13 only 14 of 56
 * signups had made it through both. The wall is what lets people work out who
 * is worth talking to *before* they arrive, so a wall holding a quarter of the
 * room only does a quarter of its job.
 *
 * Consent is the reason this is a checkbox and not automatic. `building` is
 * the field people want published, and the form never said whether it was
 * public — publishing it on everyone's behalf would turn something written for
 * the organiser into something written for the internet. Email and WeChat ID
 * are never copied here; the form promises those stay private.
 *
 * Three things it deliberately does not do on an existing card:
 *
 *   - It does not overwrite `display_name` / `bio` / `looking_for`. Someone who
 *     edited their card has said more about themselves than the signup form
 *     ever asked, and a later signup must not undo that.
 *   - It does not clear `hidden`. Taking your card down is an explicit act; a
 *     tickbox on a different form is not consent to reverse it.
 *   - It does not unpublish when the box is left unticked. The box means "put
 *     me up", not "here is my current wall setting" — the card's owner controls
 *     that from /me.
 */
export async function publishCardForSignup(signupId: string): Promise<void> {
  await ensureSchema();

  await getPool().query(
    `INSERT INTO members (signup_id, slug, display_name, bio, looking_for, published_at)
     SELECT g.id, $2, g.name, g.building, g.topic, now()
       FROM signups g
      WHERE g.id = $1
     ON CONFLICT (signup_id) DO UPDATE
        SET published_at = COALESCE(members.published_at, now()),
            updated_at   = now()`,
    [signupId, fallbackSlug(signupId)],
  );
}

export type SignupRow = {
  id: string;
  name: string;
  email: string | null;
  wechat: string | null;
  building: string | null;
  demo_intent: string | null;
  first_session: string | null;
  source: string | null;
  lang: string | null;
  bot_check: string | null;
  /** What they said they would like to talk about this week. */
  topic: string | null;
  /** Every session this person has signed up for, oldest first. */
  sessions: string[];
  /** Sessions they are waitlisted for (full when they signed up), oldest first. */
  waitlist: string[];
  /** Other times they said they could make. Empty when they did not answer. */
  availability: string[];
  /** Models they use, `intl_*` / `cn_*`. Empty when they did not answer. */
  ai_models: string[];
  /** Monthly AI spend band. Null when they did not answer. */
  ai_spend: string | null;
  /** How familiar with AI (`AI_LEVELS`). Null when they did not answer. */
  ai_level: string | null;
  /** Which industry (`INDUSTRIES`). Null when they did not answer. */
  industry: string | null;
  interest: string | null;
  biz_focus: string[];
  /** What they left on /boss (owner-lead.ts). Null when they never used it. */
  owner_lead: OwnerLeadRecord | null;
  /** Sessions this person checked in to on the day, oldest first. */
  checked_in: string[];
  /** Why they came, per session, as "2026-09-24=biz 2026-10-01=learn". Empty when never answered. */
  purposes: string;
  /** Values this person used to go by in the WeChat column (`correctWechat`). */
  wechat_former: string[];
  /** Their display name in the WeChat group, when the group bot signed them up. */
  wechat_name: string | null;
  /** What they offered to open a Thursday with (2026-10-15). */
  share_topic?: string | null;
  /** When each waitlisted session was joined, ISO timestamps keyed by date. */
  waitlist_since: Record<string, string>;
  created_at: string;
};

/**
 * Name, contact and "what I'm building" for one signup, for the signup route
 * to fill in a remembered visitor server-side. Only the name ever goes to the
 * browser (`known-profile.ts`): a remember cookie rests on a weak proof, so it
 * must not be a way to read someone's email or WeChat ID.
 */
export async function getSignupProfile(id: string): Promise<{ name: string; email: string; wechat: string; building: string; wechatLinked: boolean } | null> {
  await ensureSchema();
  const result = await getPool().query<{ name: string; email: string | null; wechat: string | null; building: string | null; linked: boolean }>(
    `SELECT name, email, wechat, building, wechat_openid IS NOT NULL AS linked FROM signups WHERE id = $1::bigint`,
    [id],
  );
  const row = result.rows[0];
  if (!row || (!row.email && !row.wechat)) return null;
  return { name: row.name, email: row.email ?? "", wechat: row.wechat ?? "", building: row.building ?? "", wechatLinked: row.linked };
}

/** QR codes older than this are expired. Kept in step with QR_TTL_MS. */
const QR_LOGIN_TTL = "5 minutes";

/** Records a freshly shown QR code, and sweeps codes nobody will ever use. */
export async function createQrLogin(token: string, pin: string): Promise<void> {
  await ensureSchema();
  await getPool().query(`DELETE FROM wechat_qr_logins WHERE created_at < now() - interval '1 day'`);
  await getPool().query(`INSERT INTO wechat_qr_logins (token, pin) VALUES ($1, $2)`, [token, pin]);
}

/** The number a pending code was shown with, for the phone's three choices. */
export async function qrLoginPin(token: string): Promise<string | null> {
  await ensureSchema();
  const result = await getPool().query<{ pin: string | null }>(`SELECT pin FROM wechat_qr_logins WHERE token = $1`, [token]);
  return result.rows[0]?.pin ?? null;
}

/** Where a code stands, as the computer and the phone both see it. */
export async function qrLoginStatus(token: string): Promise<"pending" | "approved" | "used" | "expired" | "missing" | "rejected"> {
  await ensureSchema();
  const result = await getPool().query<{ status: string; expired: boolean }>(
    `SELECT status, created_at < now() - interval '${QR_LOGIN_TTL}' AS expired FROM wechat_qr_logins WHERE token = $1`,
    [token],
  );
  const row = result.rows[0];
  if (!row) return "missing";
  if (row.status === "used") return "used";
  if (row.status === "rejected") return "rejected";
  if (row.expired) return "expired";
  return row.status === "approved" ? "approved" : "pending";
}

/**
 * The phone's "yes", with the number it picked. Only a pending, unexpired code
 * with the right number moves on; the wrong number burns the code for good, so
 * the three choices are one guess, not three.
 */
export async function approveQrLogin(token: string, signupId: string, openid: string, pin: string): Promise<"approved" | "wrong" | "gone"> {
  await ensureSchema();
  const result = await getPool().query<{ status: string }>(
    `UPDATE wechat_qr_logins
        SET status = CASE WHEN pin = $4 THEN 'approved' ELSE 'rejected' END,
            signup_id = CASE WHEN pin = $4 THEN $2::bigint END,
            openid = CASE WHEN pin = $4 THEN $3 END
      WHERE token = $1 AND status = 'pending' AND created_at >= now() - interval '${QR_LOGIN_TTL}'
      RETURNING status`,
    [token, signupId, openid, pin],
  );
  const status = result.rows[0]?.status;
  return status === "approved" ? "approved" : status === "rejected" ? "wrong" : "gone";
}

/**
 * The computer collecting its login: approved → used in one statement, so the
 * same code can never log in two browsers, however fast they ask.
 */
export async function takeQrLogin(token: string): Promise<{ signupId: string; openid: string | null } | null> {
  await ensureSchema();
  const result = await getPool().query<{ signup_id: string; openid: string | null }>(
    `UPDATE wechat_qr_logins SET status = 'used'
      WHERE token = $1 AND status = 'approved' AND created_at >= now() - interval '${QR_LOGIN_TTL}'
      RETURNING signup_id::text AS signup_id, openid`,
    [token],
  );
  const row = result.rows[0];
  return row ? { signupId: row.signup_id, openid: row.openid } : null;
}

/** The kind of person this signup said it was most recently (step 2 of the form), or null. */
export async function latestPurpose(signupId: string): Promise<string | null> {
  await ensureSchema();
  const result = await getPool().query<{ purpose: string | null }>(
    `SELECT (SELECT value FROM jsonb_each_text(purposes) ORDER BY key DESC LIMIT 1) AS purpose
       FROM signups WHERE id = $1::bigint`,
    [signupId],
  );
  return result.rows[0]?.purpose ?? null;
}

/** The signup a WeChat openid has been tied to, if any. */
export async function findSignupIdByOpenid(openid: string): Promise<string | null> {
  await ensureSchema();
  const result = await getPool().query<{ id: string }>(
    `SELECT id::text AS id FROM signups WHERE wechat_openid = $1 LIMIT 1`,
    [openid],
  );
  return result.rows[0]?.id ?? null;
}

/**
 * Ties a WeChat openid to a signup. The latest proof wins.
 *
 * Called only right after someone proved a signup is theirs with its whole
 * name (signing up, or /my). That proof is weak — a name and a WeChat ID are
 * both visible in the group chat — so a binding must never be the final word:
 * a later proof moves this openid off any other signup and onto this one, and
 * replaces whatever WeChat this signup had. The real owner can always take
 * their signup back by proving it again, and someone who signed a friend up
 * from their own WeChat is moved back to themselves the next time they sign
 * themselves up (2026-10-04 review).
 */
export async function bindOpenid(signupId: string, openid: string): Promise<boolean> {
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    try {
      await client.query(
        `UPDATE signups SET wechat_openid = NULL, updated_at = now() WHERE wechat_openid = $2 AND id <> $1::bigint`,
        [signupId, openid],
      );
      const result = await client.query(
        `UPDATE signups SET wechat_openid = $2, updated_at = now() WHERE id = $1::bigint`,
        [signupId, openid],
      );
      await client.query("COMMIT");
      return (result.rowCount ?? 0) > 0;
    } catch (error) {
      await client.query("ROLLBACK");
      // Two binds of the same openid racing: the unique index let one win.
      if ((error as { code?: string }).code === "23505") return false;
      throw error;
    }
  } finally {
    client.release();
  }
}

/**
 * "Not me" on a shared phone: unties whatever WeChat is tied to that signup.
 * By signup, not by openid, so it works even when this browser no longer holds
 * the WeChat cookie. If it was the owner's own WeChat, their next proof ties it
 * back.
 */
export async function unbindOpenid(signupId: string): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `UPDATE signups SET wechat_openid = NULL, updated_at = now() WHERE id = $1::bigint AND wechat_openid IS NOT NULL`,
    [signupId],
  );
}

/**
 * Saves the business-focus answer. Only ever called with a non-empty list and
 * for a row the person proved is theirs, so a blank never wipes an answer.
 */
export async function setBizFocus(signupId: string, focus: readonly string[]): Promise<void> {
  await ensureSchema();
  await getPool().query(`UPDATE signups SET biz_focus = $2::text[] WHERE id = $1::bigint`, [signupId, focus]);
}

/**
 * Saves what a business owner left on /boss against their signup row, and
 * their industry when the row had none (an answer given earlier is kept).
 * The id comes from `saveSignupWithResult` on the same request.
 */
export async function setOwnerLead(signupId: string, lead: OwnerLeadRecord, industry: string | null): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `UPDATE signups SET owner_lead = $2::jsonb, industry = COALESCE(industry, $3), updated_at = now() WHERE id = $1::bigint`,
    [signupId, JSON.stringify(lead), industry],
  );
}

/**
 * Saves the one-tap interest answer against a signup. The id comes from the
 * "this phone remembers you" cookie, never from anything typed, so nobody can
 * answer for someone else.
 */
export async function setSignupInterest(signupId: string, interest: string): Promise<void> {
  await ensureSchema();
  await getPool().query(`UPDATE signups SET interest = $2, updated_at = now() WHERE id = $1::bigint`, [signupId, interest]);
}

export async function listSignups(): Promise<SignupRow[]> {
  await ensureSchema();

  const result = await getPool().query<SignupRow>(
    `SELECT id, name, email, wechat, building, demo_intent, topic,
            -- Formatted in SQL like first_session is. Returned raw, the driver
            -- hands back Date objects, which stringify to "Thu Aug 13 2026 …"
            -- in the CSV export.
            COALESCE(
              (SELECT array_agg(to_char(s, 'YYYY-MM-DD') ORDER BY s)
                 FROM unnest(sessions) AS s),
              '{}'
            ) AS sessions,
            COALESCE(
              (SELECT array_agg(to_char(w, 'YYYY-MM-DD') ORDER BY w)
                 FROM unnest(waitlist) AS w),
              '{}'
            ) AS waitlist,
            to_char(first_session, 'YYYY-MM-DD') AS first_session,
            availability, ai_models, ai_spend, ai_level, industry, interest, biz_focus, owner_lead, source, lang, bot_check, wechat_former, wechat_name, share_topic, waitlist_since,
            -- The days they were actually in the room, from the check-in
            -- table. Formatted in SQL like sessions above, for the same reason.
            COALESCE(
              (SELECT array_agg(to_char(c.session, 'YYYY-MM-DD') ORDER BY c.session)
                 FROM checkins c
                WHERE c.signup_id = signups.id),
              '{}'
            ) AS checked_in,
            -- One flat string so the CSV export needs no special casing.
            COALESCE(
              (SELECT string_agg(key || '=' || value, ' ' ORDER BY key)
                 FROM jsonb_each_text(purposes)),
              ''
            ) AS purposes,
            to_char(created_at, 'YYYY-MM-DD HH24:MI') AS created_at
     FROM signups
     ORDER BY created_at DESC`,
  );

  return result.rows;
}

/* =============================================================================
   Member wall
============================================================================= */

export type MemberAsset = {
  kind: AssetKind;
  title: string;
  tagline: string | null;
  url: string | null;
  stage: ProductStage | null;
  platform: Platform | null;
};

export type Member = {
  id: string;
  slug: string;
  display_name: string;
  headline: string | null;
  bio: string | null;
  roles: Role[];
  looking_for: string | null;
  can_help: string | null;
  tags: string[];
  hidden: boolean;
  published: boolean;
  /** A paid 共创会员 (the year-long membership) — shown as a badge. */
  cocreator: boolean;
  /** 导师团 and 共建者, handed out by the organiser (2026-11-02). */
  mentor: boolean;
  builder: boolean;
  /** Every session this person signed up for, oldest first. */
  sessions: string[];
  /**
   * What they said they wanted to talk about when they last signed up.
   *
   * Read live from `signups` rather than copied onto the card, so it changes
   * by itself every week without anyone editing anything. Null once they stop
   * filling it in, which is most weeks for most people.
   */
  topic: string | null;
  /** Whether there is a photo at all. Separate from the version on purpose. */
  has_avatar: boolean;
  /** Cache-busting suffix only. It keeps climbing when a photo is removed, so
   *  it can never be used to answer "is there one". */
  avatar_version: number;
  assets: MemberAsset[];
};

/** Column list shared by every member read, so the shapes cannot drift apart. */
const MEMBER_COLUMNS = `
  m.id::text            AS id,
  m.slug,
  m.display_name,
  m.headline,
  m.bio,
  m.roles,
  m.looking_for,
  m.can_help,
  m.tags,
  m.hidden,
  (m.published_at IS NOT NULL) AS published,
  g.topic,
  (m.avatar IS NOT NULL) AS has_avatar,
  m.avatar_version,
  -- A 共创会员 (year-long membership): a paid class order within a year,
  -- matched the same way as isMember. Shown as a badge on the card.
  EXISTS (
    SELECT 1 FROM course_orders o
     WHERE o.status = 'paid' AND ${memberActiveSql("o")}
       AND (o.signup_id = g.id
            OR (g.wechat IS NOT NULL AND lower(regexp_replace(o.wechat, '\\s+', '', 'g')) = lower(regexp_replace(g.wechat, '\\s+', '', 'g'))))
  ) AS cocreator,
  -- Roles the organiser hands out (2026-11-02, person-roles.ts); badges on the card.
  EXISTS (SELECT 1 FROM person_roles r WHERE r.signup_id = g.id AND r.role = 'mentor') AS mentor,
  EXISTS (SELECT 1 FROM person_roles r WHERE r.signup_id = g.id AND r.role = 'builder') AS builder,
  COALESCE(
    (SELECT array_agg(to_char(s, 'YYYY-MM-DD') ORDER BY s) FROM unnest(g.sessions) AS s),
    '{}'
  ) AS sessions
`;

type MemberBase = Omit<Member, "assets">;

/**
 * Attaches assets to already-loaded members.
 *
 * One extra query for the whole page rather than one per member. Written this
 * way instead of a json_agg join because the aggregate turns every scalar
 * column into something the driver hands back differently, and this codebase
 * reads raw rows.
 */
async function withAssets(members: MemberBase[]): Promise<Member[]> {
  if (members.length === 0) return [];

  const result = await getPool().query<MemberAsset & { member_id: string }>(
    `SELECT member_id::text AS member_id, kind, title, tagline, url, stage, platform
       FROM member_assets
      WHERE member_id = ANY($1::bigint[])
      ORDER BY member_id, sort_order, id`,
    [members.map((member) => member.id)],
  );

  const byMember = new Map<string, MemberAsset[]>();

  for (const { member_id, ...asset } of result.rows) {
    const list = byMember.get(member_id);
    if (list) list.push(asset);
    else byMember.set(member_id, [asset]);
  }

  return members.map((member) => ({ ...member, assets: byMember.get(member.id) ?? [] }));
}

/**
 * Everyone whose card is live, most recently seen first.
 *
 * Sorted by last session rather than by any kind of score. This wall answers
 * "who is around" for a weekly meetup; ranking it by votes would quietly turn
 * it into a popularity contest, which is not what it is for.
 */
export async function listWallMembers(): Promise<Member[]> {
  await ensureSchema();

  const result = await getPool().query<MemberBase>(
    `SELECT ${MEMBER_COLUMNS}
       FROM members m
       JOIN signups g ON g.id = m.signup_id
      WHERE m.published_at IS NOT NULL AND NOT m.hidden
      ORDER BY (SELECT max(s) FROM unnest(g.sessions) AS s) DESC NULLS LAST,
               m.updated_at DESC`,
  );

  return withAssets(result.rows);
}

/** One live card, for its own page. Drafts and hidden cards 404. */
export async function getMemberBySlug(slug: string): Promise<Member | null> {
  await ensureSchema();

  const result = await getPool().query<MemberBase>(
    `SELECT ${MEMBER_COLUMNS}
       FROM members m
       JOIN signups g ON g.id = m.signup_id
      WHERE m.slug = $1 AND m.published_at IS NOT NULL AND NOT m.hidden`,
    [slug],
  );

  return (await withAssets(result.rows))[0] ?? null;
}

/** The signed-in member's own card, draft or not. */
export async function getMemberById(id: string): Promise<Member | null> {
  await ensureSchema();

  const result = await getPool().query<MemberBase>(
    `SELECT ${MEMBER_COLUMNS}
       FROM members m
       JOIN signups g ON g.id = m.signup_id
      WHERE m.id = $1`,
    [id],
  );

  return (await withAssets(result.rows))[0] ?? null;
}

/**
 * Finds the signup behind a claim attempt, and creates the draft card.
 *
 * The match is name plus one contact method, both case-insensitive and blind
 * to whitespace — "Alex 0101" and "Alex0101" are the same person
 * typing on two different days, not two people. This is a
 * soft check on purpose: there is no email sender in this project, so a
 * one-time link would mean standing up mail infrastructure first, and the
 * worst case here is that someone who already knows both your name and your
 * WeChat ID edits a page you were going to publish anyway. The organiser can
 * fix that from /admin.
 *
 * The draft is prefilled from what the person already wrote when they signed
 * up, which is the whole cold-start strategy: editing two sentences is a very
 * different ask from writing a profile from scratch.
 */
export async function claimMember(name: string, contact: string): Promise<string | null> {
  await ensureSchema();

  const pool = getPool();

  const found = await pool.query<{ id: string; name: string; building: string | null; topic: string | null }>(
    `SELECT id::text AS id, name, building, topic
       FROM signups
      WHERE regexp_replace(lower(name), '[[:space:]　]+', '', 'g')
              = regexp_replace(lower($1), '[[:space:]　]+', '', 'g')
        AND (regexp_replace(lower(email), '[[:space:]　]+', '', 'g')
               = regexp_replace(lower($2), '[[:space:]　]+', '', 'g')
          OR regexp_replace(lower(wechat), '[[:space:]　]+', '', 'g')
               = regexp_replace(lower($2), '[[:space:]　]+', '', 'g')
          -- A value they used to go by (wechat_former). The name above is
          -- required as well, so a shared nickname cannot open someone else's card.
          OR EXISTS (SELECT 1 FROM unnest(wechat_former) AS f
                      WHERE regexp_replace(lower(f), '[[:space:]　]+', '', 'g')
                            = regexp_replace(lower($2), '[[:space:]　]+', '', 'g')))
      -- Older duplicate rows can match the same person. Prefer the one that
      -- already has a card, so a claim lands on the card they published rather
      -- than opening a second, empty one.
      ORDER BY EXISTS (SELECT 1 FROM members m WHERE m.signup_id = signups.id) DESC, id
      LIMIT 1`,
    [name, contact],
  );

  const signup = found.rows[0];
  if (!signup) return null;

  // Slug defaults off the signup id because it is already unique and known
  // before the insert. Members pick a real handle in the editor.
  const result = await pool.query<{ id: string }>(
    `INSERT INTO members (signup_id, slug, display_name, bio, looking_for)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (signup_id) DO UPDATE SET updated_at = now()
     RETURNING id::text AS id`,
    [signup.id, fallbackSlug(signup.id), signup.name, signup.building, signup.topic],
  );

  return result.rows[0].id;
}

/**
 * Tags already in use on live cards, most used first.
 *
 * Feeds the editor's suggestions. Suggesting only what other people have
 * actually published is what makes tags converge into something worth
 * filtering by — a free-text field with no prompt produces thirty spellings of
 * the same idea and a filter nobody can use.
 */
/**
 * Everything on the Wharf, questions and what is attached to them.
 *
 * ⚠️ Published, unhidden cards only — the same gate as everywhere else public
 * on this site, and here it does double duty: a question can only exist for a
 * member row, and a member row only exists once somebody has claimed their
 * card. Someone who filled in the form and never ticked "put me on the wall"
 * has no question here to answer.
 */
export type WharfReply = {
  id: string;
  member_id: string;
  slug: string;
  name: string;
  kind: "coming" | "answer";
  session: string | null;
  body: string | null;
  has_image: boolean;
  created_at: string;
};

export type WharfQuestion = {
  id: string;
  member_id: string;
  slug: string;
  name: string;
  session: string | null;
  text: string;
  lane: Lane;
  /** The follow-up the coach asked, when one has been run over this row. */
  coach_ask: string | null;
  /** What it said before the author edited it. Null means never edited. */
  original_text: string | null;
  /** The question this one was merged into on /wharf, or null. See `mergeQuestions`. */
  merged_into: string | null;
  source: string;
  closed_at: string | null;
  outcome: string | null;
  thanked_id: string | null;
  created_at: string;
  replies: WharfReply[];
};

/**
 * Copies any sentence in `signups.topic` that is not yet a question row.
 *
 * Run before every read of the board rather than on a schedule or a hook. It is
 * one INSERT with an ON CONFLICT, it touches a table of tens of rows, and doing
 * it here means the board can never be stale for the most annoying possible
 * reason — somebody filled in the form and their question did not appear.
 *
 * The `md5(text)` in the unique index is what makes it idempotent. Editing the
 * form later inserts a second row rather than rewriting the first, which is the
 * entire point of these being immutable.
 */
async function syncQuestionsFromSignups(): Promise<void> {
  const pool = getPool();

  // Read, classify here, then write. An earlier version did the whole thing in
  // one INSERT ... SELECT with the lane hard-coded, which meant `classifyLane`
  // never ran for a single question — and every question comes in this way, so
  // the lane split silently did nothing at all.
  const candidates = await pool.query<{ member_id: string; session: string | null; text: string }>(`
    SELECT m.id::text AS member_id,
           to_char((SELECT max(s) FROM unnest(g.sessions) AS s), 'YYYY-MM-DD') AS session,
           btrim(g.topic) AS text
      FROM members m
      JOIN signups g ON g.id = m.signup_id
     WHERE m.published_at IS NOT NULL
       AND NOT m.hidden
       AND g.topic IS NOT NULL
       AND btrim(g.topic) <> ''
       -- ⚠️ Without this, editing a question puts the sign-up's original
       -- sentence straight back on the board as a second row. The dedupe index
       -- is on md5(text), so once the text changes the sync no longer
       -- recognises the row it already made. Measured, not assumed: one edit
       -- produced the edited question AND a fresh copy of the old one.
       AND NOT EXISTS (
             SELECT 1
               FROM wharf_questions q
              WHERE q.member_id = m.id
                AND q.original_text = btrim(g.topic)
           )
  `);

  if (candidates.rows.length === 0) return;

  // One statement for the lot. ON CONFLICT against the (member, session,
  // md5(text)) index is what makes this safe to run before every read: a
  // re-run inserts nothing, and editing the form inserts exactly one row.
  const values: unknown[] = [];
  const tuples = candidates.rows.map((row, index) => {
    values.push(row.member_id, row.session, row.text, classifyLane(row.text));
    const at = index * 4;
    return `($${at + 1}::bigint, $${at + 2}::date, $${at + 3}, $${at + 4})`;
  });

  await pool.query(
    `INSERT INTO wharf_questions (member_id, session, text, lane)
     VALUES ${tuples.join(", ")}
     ON CONFLICT DO NOTHING`,
    values,
  );
}

/**
 * The board.
 *
 * One query for the questions and one for everything attached, rather than a
 * join that would multiply each question by its replies and leave the caller
 * to undo that. Same shape as the member wall's `withAssets`.
 */
export async function listWharfQuestions(): Promise<WharfQuestion[]> {
  await ensureSchema();
  await syncQuestionsFromSignups();

  const pool = getPool();

  const questions = await pool.query<Omit<WharfQuestion, "replies">>(
    `SELECT q.id::text            AS id,
            q.member_id::text     AS member_id,
            m.slug,
            m.display_name        AS name,
            to_char(q.session, 'YYYY-MM-DD') AS session,
            q.text,
            q.lane,
            q.coach_ask,
            q.original_text,
            q.merged_into::text   AS merged_into,
            q.source,
            q.closed_at::text     AS closed_at,
            q.outcome,
            q.thanked_id::text    AS thanked_id,
            q.created_at::text    AS created_at
       FROM wharf_questions q
       JOIN members m ON m.id = q.member_id
      WHERE m.published_at IS NOT NULL AND NOT m.hidden
      ORDER BY q.session DESC NULLS LAST, q.created_at DESC`,
  );

  if (questions.rows.length === 0) return [];

  const replies = await pool.query<WharfReply & { question_id: string }>(
    `SELECT r.id::text           AS id,
            r.question_id::text  AS question_id,
            r.member_id::text    AS member_id,
            m.slug,
            m.display_name       AS name,
            r.kind,
            to_char(r.session, 'YYYY-MM-DD') AS session,
            r.body,
            (r.image IS NOT NULL) AS has_image,
            r.created_at::text   AS created_at
       FROM wharf_replies r
       JOIN members m ON m.id = r.member_id
      WHERE r.question_id = ANY($1::bigint[])
      ORDER BY r.created_at`,
    [questions.rows.map((row) => row.id)],
  );

  const byQuestion = new Map<string, WharfReply[]>();

  for (const { question_id, ...reply } of replies.rows) {
    const list = byQuestion.get(question_id);
    if (list) list.push(reply);
    else byQuestion.set(question_id, [reply]);
  }

  return questions.rows.map((question) => ({
    ...question,
    replies: byQuestion.get(question.id) ?? [],
  }));
}

/**
 * What one person has answered on the Wharf.
 *
 * ★ This is the reward, and it is deliberately not a number. "He answered
 * these four things" is evidence of what somebody knows and it is matchmaking
 * information — which is what this whole site trades in. "He has 47 points"
 * is a rank, and this site has decided four separate times that it does not
 * rank its members.
 *
 * Only answers, not claims: turning up is not a thing to be scored, and a list
 * of "said they would come" on somebody's card would quietly become an
 * attendance record.
 */
export async function listAnswersBy(
  memberId: string,
): Promise<{ question: string; slug: string; asker: string; thanked: boolean }[]> {
  await ensureSchema();

  const result = await getPool().query<{
    question: string;
    slug: string;
    asker: string;
    thanked: boolean;
  }>(
    `SELECT q.text          AS question,
            m.slug,
            m.display_name  AS asker,
            (q.thanked_id = r.id) AS thanked
       FROM wharf_replies r
       JOIN wharf_questions q ON q.id = r.question_id
       JOIN members m ON m.id = q.member_id
      WHERE r.member_id = $1
        AND r.kind = 'answer'
        AND m.published_at IS NOT NULL AND NOT m.hidden
      ORDER BY r.created_at DESC`,
    [memberId],
  );

  return result.rows;
}

/**
 * The week's answers, for the poster that gets pasted into the group.
 *
 * The other half of the same idea: the strongest thing this community can give
 * somebody for answering is to say their name in front of everybody, and the
 * Wednesday announcement is the only channel it has.
 */
export async function listRecentAnswers(
  days = 7,
): Promise<{ answerer: string; question: string }[]> {
  await ensureSchema();

  const result = await getPool().query<{ answerer: string; question: string }>(
    `SELECT am.display_name AS answerer, q.text AS question
       FROM wharf_replies r
       JOIN wharf_questions q ON q.id = r.question_id
       JOIN members am ON am.id = r.member_id
       JOIN members qm ON qm.id = q.member_id
      WHERE r.kind = 'answer'
        AND r.created_at > now() - ($1 || ' days')::interval
        AND am.published_at IS NOT NULL AND NOT am.hidden
        AND qm.published_at IS NOT NULL AND NOT qm.hidden
      ORDER BY r.created_at DESC`,
    [String(days)],
  );

  return result.rows;
}

/** Says "I will be at that session for this one". Idempotent by index. */
export async function claimQuestion(
  questionId: string,
  memberId: string,
  session: string,
): Promise<void> {
  await ensureSchema();

  await getPool().query(
    `INSERT INTO wharf_replies (question_id, member_id, kind, session)
     VALUES ($1, $2, 'coming', $3)
     ON CONFLICT DO NOTHING`,
    [questionId, memberId, session],
  );
}

/** Answers on the site. One person may answer more than once. */
export async function answerQuestion(
  questionId: string,
  memberId: string,
  body: string,
  image: { bytes: Buffer; mime: string } | null,
): Promise<string> {
  await ensureSchema();

  const result = await getPool().query<{ id: string }>(
    `INSERT INTO wharf_replies (question_id, member_id, kind, body, image, image_mime)
     VALUES ($1, $2, 'answer', $3, $4, $5)
     RETURNING id::text AS id`,
    [questionId, memberId, body, image?.bytes ?? null, image?.mime ?? null],
  );

  return result.rows[0].id;
}

/**
 * The asker closes their own question.
 *
 * ⚠️ `member_id = $2` in the WHERE is the authorisation, not a nicety: without
 * it anybody signed in could close anybody's question.
 */
export async function closeQuestion(
  questionId: string,
  memberId: string,
  outcome: string | null,
  thankedId: string | null,
): Promise<boolean> {
  await ensureSchema();

  const result = await getPool().query(
    `UPDATE wharf_questions
        SET closed_at = now(), outcome = $3, thanked_id = $4
      WHERE id = $1 AND member_id = $2 AND closed_at IS NULL`,
    [questionId, memberId, outcome, thankedId],
  );

  return (result.rowCount ?? 0) > 0;
}

/** Somebody with a card asks something directly, outside the form. */
/** Returns the new row's id, or null when the same sentence was already there. */
export async function askQuestion(memberId: string, text: string, session: string | null, lane: string): Promise<string | null> {
  await ensureSchema();

  const result = await getPool().query<{ id: string }>(
    `INSERT INTO wharf_questions (member_id, session, text, lane, source)
     VALUES ($1, $2, $3, $4, 'site')
     ON CONFLICT DO NOTHING
     RETURNING id::text AS id`,
    [memberId, session, text, lane],
  );
  return result.rows[0]?.id ?? null;
}

/**
 * What a new question is compared against (`wharf-similar.ts`): every question
 * on the board that stands for itself — not merged into another, from a card
 * that is showing — and is still open, or was closed with an answer.
 * "想聊的" lines are left out: they are not questions and cannot be answered.
 */
export async function listSimilarCandidates(): Promise<{ id: string; text: string; answers: number }[]> {
  await ensureSchema();

  const result = await getPool().query<{ id: string; text: string; answers: number }>(
    `SELECT q.id::text AS id,
            q.text,
            (SELECT count(*) FROM wharf_replies r WHERE r.question_id = q.id AND r.kind = 'answer')::int AS answers
       FROM wharf_questions q
       JOIN members m ON m.id = q.member_id
      WHERE q.merged_into IS NULL
        AND q.lane IN ('question', 'vague')
        AND m.published_at IS NOT NULL AND NOT m.hidden
        AND (q.closed_at IS NULL
             OR EXISTS (SELECT 1 FROM wharf_replies r WHERE r.question_id = q.id AND r.kind = 'answer'))`,
  );
  return result.rows;
}

/**
 * The asker takes their own rows back out from under `targetId` — all of them,
 * since one person can have the same question there from several weeks.
 * Only rows belonging to `memberId` are touched. Returns false if there were none.
 */
export async function unmergeOwnQuestion(targetId: string, memberId: string): Promise<boolean> {
  await ensureSchema();
  const result = await getPool().query(
    `UPDATE wharf_questions SET merged_into = NULL WHERE merged_into = $1 AND member_id = $2`,
    [targetId, memberId],
  );
  return (result.rowCount ?? 0) > 0;
}

/** How many of this person's questions are still open. The one-at-a-time gate. */
export async function openQuestionCount(memberId: string): Promise<number> {
  await ensureSchema();

  const result = await getPool().query<{ n: string }>(
    `SELECT count(*)::text AS n
       FROM wharf_questions
      WHERE member_id = $1 AND closed_at IS NULL AND source = 'site' AND merged_into IS NULL`,
    [memberId],
  );

  return Number(result.rows[0].n);
}

/**
 * Files questions under one kept question, so /wharf shows it once with every
 * asker's name under it. Returns how many rows were merged.
 *
 * - `keep` is resolved to its own root first, so chains never form.
 * - Rows already merged into any of `ids` follow them to `keep`.
 * - A row somebody has claimed or answered is skipped: its replies are shown
 *   on its own entry, and merging it away would hide them.
 */
export async function mergeQuestions(keep: string, ids: readonly string[]): Promise<number> {
  await ensureSchema();
  const pool = getPool();

  const root = await pool.query<{ id: string }>(
    `SELECT coalesce(merged_into, id)::text AS id FROM wharf_questions WHERE id = $1`,
    [keep],
  );
  if (root.rows.length === 0) return 0;
  const target = root.rows[0].id;
  const others = ids.filter((id) => id !== target);
  if (others.length === 0) return 0;

  const merged = await pool.query<{ id: string }>(
    `UPDATE wharf_questions q
        SET merged_into = $1
      WHERE q.id = ANY($2::bigint[])
        AND q.id <> $1
        AND NOT EXISTS (SELECT 1 FROM wharf_replies r WHERE r.question_id = q.id)
      RETURNING q.id::text AS id`,
    [target, others],
  );
  const moved = merged.rows.map((row) => row.id);

  // Only rows that actually moved take their own merges with them. A skipped
  // row (it has replies) keeps its askers: re-pointing them anyway would put
  // their names under a question they never asked (2026-09-29 review).
  if (moved.length > 0) {
    await pool.query(
      `UPDATE wharf_questions SET merged_into = $1 WHERE merged_into = ANY($2::bigint[]) AND id <> $1`,
      [target, moved],
    );
  }

  return moved.length;
}

/** Undoes one merge: the row is its own entry on /wharf again. */
export async function unmergeQuestion(id: string): Promise<void> {
  await ensureSchema();
  await getPool().query(`UPDATE wharf_questions SET merged_into = NULL WHERE id = $1`, [id]);
}

/** Moves one question between lanes. The admin override the heuristic needs. */
export async function setQuestionLane(id: string, lane: Lane, coachAsk?: string | null): Promise<void> {
  await ensureSchema();

  // `coach_ask` is only written when a reason is supplied. Moving a question by
  // hand from /admin passes none and leaves whatever was there, because the
  // organiser's judgement and the model's are different things and overwriting
  // one with the other loses the audit trail of why a row moved.
  if (coachAsk === undefined) {
    await getPool().query(`UPDATE wharf_questions SET lane = $2 WHERE id = $1`, [id, lane]);
    return;
  }

  await getPool().query(`UPDATE wharf_questions SET lane = $2, coach_ask = $3 WHERE id = $1`, [
    id,
    lane,
    coachAsk,
  ]);
}

/** An answer's picture. Returned as bytes, like an avatar. */
export async function getReplyImage(
  replyId: string,
): Promise<{ bytes: Buffer; mime: string } | null> {
  await ensureSchema();

  const result = await getPool().query<{ image: Buffer | null; image_mime: string | null }>(
    `SELECT image, image_mime FROM wharf_replies WHERE id = $1`,
    [replyId],
  );

  const row = result.rows[0];
  if (!row?.image || !row.image_mime) return null;

  return { bytes: row.image, mime: row.image_mime };
}

/** Deletes one reply. Admin only — the escape hatch for a bad screenshot. */
export async function deleteReply(replyId: string): Promise<void> {
  await ensureSchema();

  await getPool().query(`DELETE FROM wharf_replies WHERE id = $1`, [replyId]);
}

/**
 * How many people have ever signed up. A count, and nothing else.
 *
 * Deliberately not `listSignups().length`: that returns names, emails and
 * WeChat IDs, and this number is wanted by a public page. A page that only
 * needs a total should not be handed the table to get it.
 *
 * ⚠️ It is a count of *people*, not of attendances, and not of who turned up.
 * Four sessions in, signing up and being in the room are measurably different
 * numbers, so nothing built on this may call it attendance. Attendance is a
 * separate record: see `countCheckins` and the check-in section below.
 */
export async function countSignups(): Promise<number> {
  await ensureSchema();

  const result = await getPool().query<{ n: string }>(`SELECT count(*)::text AS n FROM signups`);

  return Number(result.rows[0].n);
}

export async function listPublishedTags(limit = 24): Promise<string[]> {
  await ensureSchema();

  const result = await getPool().query<{ tag: string }>(
    `SELECT t AS tag
       FROM members m, unnest(m.tags) AS t
      WHERE m.published_at IS NOT NULL AND NOT m.hidden
      GROUP BY t
      ORDER BY count(*) DESC, t
      LIMIT $1`,
    [limit * 2],
  );

  // Case-insensitive dedupe after the fact: "AI Agent" and "ai agent" are one
  // tag, and the more popular spelling arrives first so it wins.
  const seen = new Set<string>();
  const out: string[] = [];

  for (const { tag } of result.rows) {
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(tag);
    if (out.length >= limit) break;
  }

  return out;
}

/**
 * The stored avatar bytes, for the route that serves them.
 *
 * Gated the same way the card is. Without this, a hidden or still-draft card
 * leaked its owner's photo to anyone counting upwards through /api/avatar/1,
 * /2, /3 — the ids are sequential and the route needs no credential. `viewerId`
 * is the signed-in member, who must always be able to see their own picture in
 * the editor before they publish.
 */
export async function getMemberAvatar(
  id: string,
  viewerId: string | null,
): Promise<{ bytes: Buffer; mime: string } | null> {
  await ensureSchema();

  const result = await getPool().query<{
    avatar: Buffer | null;
    avatar_mime: string | null;
    visible: boolean;
  }>(
    `SELECT avatar, avatar_mime,
            (published_at IS NOT NULL AND NOT hidden) AS visible
       FROM members
      WHERE id = $1`,
    [id],
  );

  const row = result.rows[0];
  if (!row?.avatar) return null;
  if (!row.visible && viewerId !== id) return null;

  return { bytes: row.avatar, mime: row.avatar_mime ?? "image/jpeg" };
}

export async function saveMemberAvatar(id: string, bytes: Buffer, mime: string): Promise<number> {
  await ensureSchema();

  const result = await getPool().query<{ avatar_version: number }>(
    `UPDATE members
        SET avatar = $2, avatar_mime = $3, avatar_version = avatar_version + 1, updated_at = now()
      WHERE id = $1
      RETURNING avatar_version`,
    [id, bytes, mime],
  );

  return result.rows[0]?.avatar_version ?? 0;
}

/** Back to the monogram. The version still moves, so caches let go of the old one. */
export async function clearMemberAvatar(id: string): Promise<void> {
  await ensureSchema();

  await getPool().query(
    `UPDATE members
        SET avatar = NULL, avatar_mime = NULL, avatar_version = avatar_version + 1, updated_at = now()
      WHERE id = $1`,
    [id],
  );
}

/** Every card, published or not, for the organiser's moderation table. */
export type AdminMember = {
  id: string;
  slug: string;
  display_name: string;
  headline: string | null;
  published: boolean;
  hidden: boolean;
  updated_at: string;
};

export async function listAllMembers(): Promise<AdminMember[]> {
  await ensureSchema();

  const result = await getPool().query<AdminMember>(
    `SELECT id::text AS id, slug, display_name, headline,
            (published_at IS NOT NULL) AS published, hidden,
            to_char(updated_at, 'YYYY-MM-DD HH24:MI') AS updated_at
       FROM members
      ORDER BY updated_at DESC`,
  );

  return result.rows;
}

/**
 * Takes a card off the wall, or puts it back.
 *
 * The claim check is deliberately soft, so there had to be a way to undo
 * someone else's edit that did not involve opening a psql session. Hiding
 * rather than deleting: the row is still the member's, and the organiser
 * reversing a decision should not cost them their card.
 */
export async function setMemberHidden(id: string, hidden: boolean): Promise<void> {
  await ensureSchema();

  await getPool().query(
    `UPDATE members SET hidden = $2, hidden_by_admin = $2, updated_at = now() WHERE id = $1`,
    [id, hidden],
  );
}

/** Raised when the handle someone typed is already taken. */
export class SlugTakenError extends Error {}

/**
 * Writes a card and replaces its assets.
 *
 * Assets are deleted and re-inserted rather than diffed: the editor submits the
 * whole list, there are at most eight of them, and a diff would need stable ids
 * round-tripped through the client for no benefit.
 */
export async function saveMember(id: string, profile: ProfileInput): Promise<void> {
  await ensureSchema();

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    try {
      await client.query(
        `UPDATE members SET
           slug         = $2,
           display_name = $3,
           headline     = $4,
           bio          = $5,
           roles        = $6,
           looking_for  = $7,
           can_help     = $8,
           tags         = $9,
           -- The member's own choice, except that an organiser's hide stands.
           hidden       = ($10::boolean OR hidden_by_admin),
           -- Publishing is one-way from the editor's point of view: taking a
           -- card down is what the hidden flag is for. Keeping the original
           -- timestamp means "member since" stays true after every later edit.
           published_at = CASE WHEN $11 THEN COALESCE(published_at, now()) ELSE published_at END,
           updated_at   = now()
         WHERE id = $1`,
        [
          id,
          profile.slug,
          profile.displayName,
          profile.headline,
          profile.bio,
          profile.roles,
          profile.lookingFor,
          profile.canHelp,
          profile.tags,
          profile.hidden,
          profile.publish,
        ],
      );
    } catch (error) {
      // 23505 is unique_violation, and `slug` is the only unique column this
      // statement touches.
      if ((error as { code?: string }).code === "23505") throw new SlugTakenError();
      throw error;
    }

    await client.query(`DELETE FROM member_assets WHERE member_id = $1`, [id]);

    for (const [index, asset] of profile.assets.entries()) {
      await client.query(
        `INSERT INTO member_assets (member_id, kind, title, tagline, url, stage, platform, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [id, asset.kind, asset.title, asset.tagline, asset.url, asset.stage, asset.platform, index],
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Takes one call out of today's budget. Returns false when the day is spent.
 *
 * ⚠️ **The per-member rate limit is not a spend cap, and this is why.** The
 * member cookie is self-serve: two POSTs — one to /api/signup, one to /api/claim
 * — mint a fresh one, the sign-up form's bot challenge is advisory by design
 * (a missing token is accepted so that WeChat's in-app browser can still sign
 * people up), and the cookie then lasts six months. So "6 an hour each" bounds
 * one person and bounds nothing in total: the number of people is the thing an
 * attacker controls.
 *
 * The decision itself is in `coach-budget.ts`, where it can be tested. This is
 * the wrapper that hands it the pool.
 */
export async function spendCoachCall(limit: number): Promise<boolean> {
  const pool = getPool();
  await ensureSchema();

  return spendFrom((sql, params) => pool.query(sql, params), limit);
}

/**
 * The questions a triage pass may touch.
 *
 * ⚠️ Three exclusions, and each one is a row that must not be demoted:
 * closed ones are finished, ones with a claim or an answer have already proved
 * somebody could act on them (whatever a model thinks of the wording), and ones
 * already out of the question lane are somebody's earlier decision.
 */
export async function listTriageCandidates(): Promise<
  { id: string; text: string; lane: Lane }[]
> {
  await ensureSchema();

  const result = await getPool().query<{ id: string; text: string; lane: Lane }>(
    `SELECT q.id::text AS id, q.text, q.lane
       FROM wharf_questions q
       JOIN members m ON m.id = q.member_id
      WHERE m.published_at IS NOT NULL AND NOT m.hidden
        AND q.lane = 'question'
        AND q.closed_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM wharf_replies r WHERE r.question_id = q.id)
      ORDER BY q.created_at DESC`,
  );

  return result.rows;
}

/**
 * Rewrites a question, if it is still the author's alone to rewrite.
 *
 * The guard is in the WHERE, not in the caller: ownership, not closed, and
 * nothing attached. A check done in TypeScript would be a check two concurrent
 * requests can both pass.
 *
 * `coalesce(original_text, text)` keeps the FIRST wording across any number of
 * edits — the point of the column is what the person originally wrote, not what
 * they wrote one revision ago.
 */
export async function editQuestion(
  id: string,
  memberId: string,
  text: string,
  lane: Lane,
): Promise<"ok" | "not_yours" | "duplicate"> {
  await ensureSchema();

  try {
    const result = await getPool().query(
      `UPDATE wharf_questions q
          SET text = $3,
              original_text = coalesce(q.original_text, q.text),
              lane = $4,
              -- The follow-up was about the old wording. Keeping it would
              -- caption a new sentence with an old complaint.
              coach_ask = NULL
        WHERE q.id = $1
          AND q.member_id = $2
          AND q.closed_at IS NULL
          AND NOT EXISTS (SELECT 1 FROM wharf_replies r WHERE r.question_id = q.id)
        RETURNING q.id`,
      [id, memberId, text, lane],
    );

    return result.rowCount === 1 ? "ok" : "not_yours";
  } catch (error) {
    // The unique index is (member, session, md5(text)): editing one question
    // into the exact words of another of your own is the one way to hit it.
    if ((error as { code?: string }).code === "23505") return "duplicate";
    throw error;
  }
}

/* ── Decks ──────────────────────────────────────────────────────────────────
 *
 * The phone-as-projector feature. See `@/lib/deck` for why the page number is
 * the only thing that moves while a deck is being presented.
 * ------------------------------------------------------------------------- */

export type DeckRow = {
  code: string;
  title: string | null;
  presenterKey: string;
  currentIndex: number;
  slideCount: number;
  /** Cache generation for this deck's slide URLs. See the column's comment. */
  rev: number;
  createdAt: Date;
};

/**
 * Opens a room, retrying if the four-digit code is already taken.
 *
 * The code is short on purpose (it gets read out loud), so collisions are
 * expected rather than exceptional and are handled here instead of by making
 * it longer. Only a live room can collide: `closeStaleDecks` frees the codes
 * of old ones, so the space this is drawing from is "rooms from the last few
 * days", not "every room ever".
 */
export async function createDeck(title: string | null): Promise<DeckRow> {
  await ensureSchema();

  const pool = getPool();

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = newDeckCode();
    const presenterKey = newPresenterKey();

    try {
      const result = await pool.query<{ created_at: Date }>(
        `INSERT INTO decks (code, title, presenter_key) VALUES ($1, $2, $3) RETURNING created_at`,
        [code, title, presenterKey],
      );

      return {
        code,
        title,
        presenterKey,
        currentIndex: 0,
        slideCount: 0,
        rev: 0,
        createdAt: result.rows[0].created_at,
      };
    } catch (error) {
      // 23505 is unique_violation: this code is in use. Anything else is a
      // real failure and must not be retried into a loop.
      if ((error as { code?: string }).code !== "23505") throw error;
    }
  }

  throw new Error("could not allocate a deck code");
}

export async function getDeck(code: string): Promise<DeckRow | null> {
  await ensureSchema();

  const result = await getPool().query<{
    code: string;
    title: string | null;
    presenter_key: string;
    current_index: number;
    rev: number;
    slide_count: string;
    created_at: Date;
  }>(
    `SELECT d.code, d.title, d.presenter_key, d.current_index, d.rev, d.created_at,
            (SELECT count(*) FROM deck_slides s WHERE s.code = d.code) AS slide_count
       FROM decks d
      WHERE d.code = $1`,
    [code],
  );

  const row = result.rows[0];
  if (!row) return null;

  return {
    code: row.code,
    title: row.title,
    presenterKey: row.presenter_key,
    currentIndex: row.current_index,
    rev: row.rev,
    // count() comes back as a string from `pg`; every caller wants a number.
    slideCount: Number(row.slide_count),
    createdAt: row.created_at,
  };
}

/**
 * Appends a page.
 *
 * Order comes from the client uploading one page at a time, which is also what
 * makes a flaky connection retry one small request instead of restarting a
 * whole deck. The position is nevertheless chosen inside the statement rather
 * than sent along: a retry that actually succeeded the first time, or a second
 * browser tab left open on the same deck, would otherwise send a number that is
 * already taken and be rejected by the primary key — which on a phone looks
 * exactly like "some of my slides didn't upload".
 */
export async function addDeckSlide(
  code: string,
  image: { bytes: Buffer; mime: string; text?: string },
): Promise<number> {
  await ensureSchema();

  const result = await getPool().query<{ idx: number }>(
    `INSERT INTO deck_slides (code, idx, image, image_mime, text)
     SELECT $1, coalesce(max(idx) + 1, 0), $2, $3, $4 FROM deck_slides WHERE code = $1
     RETURNING idx`,
    [code, image.bytes, image.mime, image.text || null],
  );

  return result.rows[0].idx;
}

export async function getDeckSlide(
  code: string,
  idx: number,
): Promise<{ bytes: Buffer; mime: string } | null> {
  await ensureSchema();

  const result = await getPool().query<{ image: Buffer; image_mime: string }>(
    `SELECT image, image_mime FROM deck_slides WHERE code = $1 AND idx = $2`,
    [code, idx],
  );

  const row = result.rows[0];
  if (!row) return null;

  return { bytes: row.image, mime: row.image_mime };
}

/** Throws the deck away and starts again. The room code survives, so a QR
 *  already on the table keeps working. */
export async function clearDeckSlides(code: string): Promise<number> {
  await ensureSchema();

  const pool = getPool();
  await pool.query(`DELETE FROM deck_slides WHERE code = $1`, [code]);

  // The new generation is returned so the caller can broadcast it: every phone
  // in the room has to be told to stop trusting the pages it already has.
  const result = await pool.query<{ rev: number }>(
    `UPDATE decks SET current_index = 0, rev = rev + 1, updated_at = now()
      WHERE code = $1
     RETURNING rev`,
    [code],
  );

  return result.rows[0]?.rev ?? 0;
}

/**
 * Turns the page, and reports where the deck actually ended up.
 *
 * The clamp is done in SQL against the live page count rather than against a
 * number the caller read earlier: the presenter can still be uploading while
 * the room is watching, so "the last page" is a moving target.
 */
export async function setDeckIndex(
  code: string,
  index: number,
): Promise<{ index: number; slideCount: number; rev: number } | null> {
  await ensureSchema();

  const result = await getPool().query<{ current_index: number; rev: number; slide_count: string }>(
    `WITH pages AS (SELECT count(*) AS n FROM deck_slides WHERE code = $1)
     UPDATE decks
        SET current_index = greatest(0, least($2::int, (SELECT n FROM pages)::int - 1)),
            updated_at = now()
      WHERE code = $1
     RETURNING current_index, rev, (SELECT n FROM pages) AS slide_count`,
    [code, index],
  );

  const row = result.rows[0];
  if (!row) return null;

  return { index: row.current_index, rev: row.rev, slideCount: Number(row.slide_count) };
}

/**
 * The rooms opened recently, for the admin page's list.
 *
 * ⚠️ This DOES return the presenter key, and an earlier version deliberately
 * did not — on the reasoning that a key is a secret and a list is a list. That
 * was wrong twice over. It protects nothing: the only page that calls this is
 * behind ADMIN_TOKEN, and anyone holding that can mint unlimited new rooms and
 * keys anyway. And it made a room unrecoverable — close the tab and the room
 * is gone, which is a bad property five minutes before somebody presents.
 */
export async function listRecentDecks(limit = 10): Promise<
  Array<{
    code: string;
    title: string | null;
    presenterKey: string;
    slideCount: number;
    createdAt: Date;
  }>
> {
  await ensureSchema();

  const result = await getPool().query<{
    code: string;
    title: string | null;
    presenter_key: string;
    slide_count: string;
    created_at: Date;
  }>(
    `SELECT d.code, d.title, d.presenter_key, d.created_at,
            (SELECT count(*) FROM deck_slides s WHERE s.code = d.code) AS slide_count
       FROM decks d
      ORDER BY d.created_at DESC
      LIMIT $1`,
    [limit],
  );

  return result.rows.map((row) => ({
    code: row.code,
    title: row.title,
    presenterKey: row.presenter_key,
    slideCount: Number(row.slide_count),
    createdAt: row.created_at,
  }));
}

/**
 * Closes one room by hand.
 *
 * The seven-day sweep below is the rule; this is for the ordinary case of
 * having opened one by mistake, or of a talk finishing and the slides not
 * being something anyone wants sitting on a server until Thursday next week.
 * `ON DELETE CASCADE` on `deck_slides` takes the pages with it.
 */
export async function deleteDeck(code: string): Promise<void> {
  await ensureSchema();
  await getPool().query(`DELETE FROM decks WHERE code = $1`, [code]);
}

/**
 * Drops rooms older than a week, and with them their pages.
 *
 * Two reasons, and the second is the one that matters. The small one is that
 * slide images are the largest rows this database holds and a talk is over the
 * moment it ends. The real one is that these are *other people's* uploads —
 * whatever somebody put on a slide to show the table for ten minutes, this
 * site should not still be holding a month later.
 */
export async function closeStaleDecks(): Promise<number> {
  await ensureSchema();

  const result = await getPool().query(
    // A speaker's room for a Thursday still to come is kept however early it
    // was opened: those slides are for that morning (speak.ts).
    `DELETE FROM decks WHERE created_at < now() - interval '7 days'
        AND NOT EXISTS (SELECT 1 FROM session_shares x WHERE x.deck_code = decks.code AND x.deck_key = decks.presenter_key AND x.session >= current_date)`,
  );

  return result.rowCount ?? 0;
}

/* =============================================================================
   Check-ins
============================================================================= */

/** One person on the day's list, as the check-in page sees them. */
export type RosterRow = {
  id: string;
  name: string;
  building: string | null;
  sessions: string[];
  /** Whether a published, not-hidden card exists — what the wall would show. */
  has_card: boolean;
  /** Identity, shown on the check-in confirm step (2026-11-02). */
  cocreator: boolean;
  mentor: boolean;
  builder: boolean;
};

/**
 * Everyone on the list for a session: signed up for it, or already checked in
 * to it. No contact details — this goes to a page anyone with the day's code
 * can open, and a name plus a few words of "what I'm building" is all it
 * takes to find yourself on it.
 */
export async function listRoster(session: string): Promise<RosterRow[]> {
  await ensureSchema();

  const result = await getPool().query<RosterRow>(
    `SELECT g.id::text AS id, g.name, g.building,
            COALESCE(
              (SELECT array_agg(to_char(s, 'YYYY-MM-DD') ORDER BY s) FROM unnest(g.sessions) AS s),
              '{}'
            ) AS sessions,
            EXISTS (
              SELECT 1 FROM members m
               WHERE m.signup_id = g.id AND m.published_at IS NOT NULL AND NOT m.hidden
            ) AS has_card,
            EXISTS (
              SELECT 1 FROM course_orders o
               WHERE o.status = 'paid' AND ${memberActiveSql("o")}
                 AND (o.signup_id = g.id
                      OR (g.wechat IS NOT NULL AND lower(regexp_replace(o.wechat, '\\s+', '', 'g')) = lower(regexp_replace(g.wechat, '\\s+', '', 'g'))))
            ) AS cocreator,
            EXISTS (SELECT 1 FROM person_roles r WHERE r.signup_id = g.id AND r.role = 'mentor') AS mentor,
            EXISTS (SELECT 1 FROM person_roles r WHERE r.signup_id = g.id AND r.role = 'builder') AS builder
       FROM signups g
      WHERE $1::date = ANY(g.sessions)
         OR EXISTS (SELECT 1 FROM checkins c WHERE c.signup_id = g.id AND c.session = $1::date)
      ORDER BY g.created_at`,
    [session],
  );

  return result.rows;
}

export type CheckinRow = {
  signup_id: string;
  name: string;
  building: string | null;
  wechat: string | null;
  on_wall: boolean;
  source: CheckinSource;
  created_at: string;
  /** Null when this person never claimed a card. */
  member: { slug: string; published: boolean; hidden: boolean } | null;
};

/**
 * Who has checked in to a session, earliest first.
 *
 * Carries the WeChat ID because the organiser's view needs it to tell two
 * people with the same name apart. The public pages must not pass this row
 * through: they read it, keep the name, and drop the rest.
 */
export async function listCheckins(session: string): Promise<CheckinRow[]> {
  await ensureSchema();

  const result = await getPool().query<
    Omit<CheckinRow, "member"> & { slug: string | null; published: boolean | null; hidden: boolean | null }
  >(
    `SELECT c.signup_id::text AS signup_id, g.name, g.building, g.wechat,
            c.on_wall, c.source,
            to_char(c.created_at AT TIME ZONE 'Australia/Sydney', 'HH24:MI') AS created_at,
            m.slug, (m.published_at IS NOT NULL) AS published, m.hidden
       FROM checkins c
       JOIN signups g ON g.id = c.signup_id
       LEFT JOIN members m ON m.signup_id = g.id
      WHERE c.session = $1::date
      ORDER BY c.created_at, c.id`,
    [session],
  );

  return result.rows.map(({ slug, published, hidden, ...row }) => ({
    ...row,
    member: slug ? { slug, published: published === true, hidden: hidden === true } : null,
  }));
}

/**
 * Records that someone is in the room.
 *
 * Idempotent on (session, person): tapping twice, or tapping after the
 * organiser already ticked you, keeps one row. When the person taps, their
 * wall answer replaces the old one, so "actually, do show my name" is a
 * matter of tapping again — and the source becomes theirs. When the
 * organiser ticks a name that is already there, nothing changes: the
 * organiser cannot answer "show my name" on somebody else's behalf, in either
 * direction.
 */
export async function checkIn(input: {
  session: string;
  signupId: string;
  onWall: boolean;
  source: CheckinSource;
}): Promise<void> {
  await ensureSchema();

  const onConflict =
    input.source === "admin"
      ? `DO NOTHING`
      : `DO UPDATE SET on_wall = EXCLUDED.on_wall, source = EXCLUDED.source`;

  await getPool().query(
    `INSERT INTO checkins (session, signup_id, on_wall, source)
     VALUES ($1::date, $2, $3, $4)
     ON CONFLICT (session, signup_id) ${onConflict}`,
    [input.session, input.signupId, input.onWall, input.source],
  );
}

/** Takes a check-in back. For the organiser, when a tap was a mistake. */
export async function undoCheckin(session: string, signupId: string): Promise<void> {
  await ensureSchema();

  await getPool().query(
    `DELETE FROM checkins WHERE session = $1::date AND signup_id = $2`,
    [session, signupId],
  );
}

/**
 * How many checked in, per session that has any. The number the archive
 * shows as "turned up" — the first figure on this site that is one.
 */
export async function countCheckins(): Promise<Map<string, number>> {
  await ensureSchema();

  const result = await getPool().query<{ session: string; n: string }>(
    `SELECT to_char(session, 'YYYY-MM-DD') AS session, count(*)::text AS n
       FROM checkins
      GROUP BY session`,
  );

  return new Map(result.rows.map((row) => [row.session, Number(row.n)]));
}

/**
 * How many people booked or waitlisted each morning, for the archive's
 * turnout estimate (`estimateTurnout`). A waitlist place counts: on this site
 * it means "can come, just without a reserved seat" (2026-09-28).
 */
export async function countBookings(): Promise<Map<string, number>> {
  await ensureSchema();

  const result = await getPool().query<{ session: string; n: string }>(
    `SELECT to_char(d, 'YYYY-MM-DD') AS session, count(DISTINCT s.id)::text AS n
       FROM signups s
      CROSS JOIN LATERAL unnest(s.sessions || s.waitlist) AS d
      GROUP BY d`,
  );

  return new Map(result.rows.map((row) => [row.session, Number(row.n)]));
}

/* ── One account (2026-10-11) ──────────────────────────────────────────── */

/** How a browser came to be recognised (`recordLogin`). */
export type LoginMethod = "wechat_silent" | "wechat_link" | "wechat_qr" | "wechat_session" | "lookup" | "claim" | "signup";

/**
 * Counts one login. Never throws: a login must not fail because counting it
 * did, so every error is logged and swallowed here rather than at each caller.
 */
export async function recordLogin(method: LoginMethod, signupId: string | null): Promise<void> {
  try {
    await ensureSchema();
    await getPool().query(`INSERT INTO login_events (method, signup_id) VALUES ($1, $2::bigint)`, [method, signupId]);
  } catch (error) {
    console.error("[login] could not count a login", error);
  }
}

/** Logins in the last `days` days, by method: how many, and how many people. */
export async function listLoginStats(days = 30): Promise<{ method: string; logins: number; people: number }[]> {
  await ensureSchema();
  const result = await getPool().query<{ method: string; logins: string; people: string }>(
    `SELECT method, count(*)::text AS logins, count(DISTINCT signup_id)::text AS people
       FROM login_events
      WHERE created_at >= now() - make_interval(days => $1::int)
      GROUP BY method
      ORDER BY count(*) DESC`,
    [days],
  );
  return result.rows.map((row) => ({ method: row.method, logins: Number(row.logins), people: Number(row.people) }));
}

/** The signup behind a card, or null if the card is gone. */
export async function findSignupIdForMember(memberId: string): Promise<string | null> {
  await ensureSchema();
  const result = await getPool().query<{ id: string }>(
    `SELECT signup_id::text AS id FROM members WHERE id = $1::bigint`,
    [memberId],
  );
  return result.rows[0]?.id ?? null;
}

/** The card for a signup, or null if they have not got one. */
export async function findMemberIdForSignup(signupId: string): Promise<string | null> {
  await ensureSchema();
  const result = await getPool().query<{ id: string }>(
    `SELECT id::text AS id FROM members WHERE signup_id = $1::bigint`,
    [signupId],
  );
  return result.rows[0]?.id ?? null;
}

/**
 * The card for a signup, creating a draft from the signup if there is none —
 * what a claim does, for someone the site already recognises. A draft has no
 * `published_at`, so it is not on the wall until they choose. Null if the
 * signup itself is gone.
 */
export async function ensureMemberForSignup(signupId: string): Promise<string | null> {
  await ensureSchema();
  const result = await getPool().query<{ id: string }>(
    `INSERT INTO members (signup_id, slug, display_name, bio, looking_for)
     SELECT id, $2, name, building, topic FROM signups WHERE id = $1::bigint
     ON CONFLICT (signup_id) DO UPDATE SET updated_at = now()
     RETURNING id::text AS id`,
    [signupId, fallbackSlug(signupId)],
  );
  return result.rows[0]?.id ?? null;
}

/* ── The paid class (2026-10-12) ──────────────────────────────────────── */

export type CourseOrder = {
  id: string;
  signup_id: string | null;
  name: string;
  wechat: string;
  industry: string | null;
  biz_focus: string[];
  note: string | null;
  ref: string;
  status: "pending" | "paid" | "cancelled" | "waitlist";
  created_at: string;
  paid_at: string | null;
  /** When they said they had transferred. */
  claimed_at: string | null;
  /** In the room or online; null when never asked. */
  attend: Attend | null;
  /** Has a paid order for an earlier class, so this one is a refresher (`PAST_CLASS_IDS`). */
  refresher: boolean;
};

/**
 * Signs someone up for a class, or hands back the order they already have.
 *
 * One order per WeChat ID per class: signing up twice returns the first
 * order's reference, so a nervous double tap never means two transfers. The
 * cap is checked under a transaction-scoped advisory lock, so two people
 * taking the 40th place at the same moment cannot both get it.
 */
export async function createCourseOrder(input: {
  course: string;
  cap: number;
  signupId: string | null;
  name: string;
  wechat: string;
  industry: string | null;
  bizFocus: string[];
  note: string | null;
  ref: string;
  /**
   * Confirmed without a transfer: a 共创会员 taking a class their membership
   * already covers (2026-11-01). Still takes a place and still waitlists when
   * the class is full. Callers decide this from isMember, never from the form.
   */
  free?: boolean;
  /** In the room or online; memberships leave it out. */
  attend?: Attend | null;
}): Promise<{ ref: string; status: CourseOrder["status"]; existing: boolean }> {
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [`course:${input.course}`]);

    const existing = await client.query<{ id: string; ref: string; status: CourseOrder["status"] }>(
      `SELECT id::text AS id, ref, status FROM course_orders
        WHERE course = $1 AND lower(regexp_replace(wechat, '\\s+', '', 'g')) = lower(regexp_replace($2, '\\s+', '', 'g'))`,
      [input.course, input.wechat],
    );
    if (existing.rows[0] && existing.rows[0].status !== "cancelled") {
      // Same person again: keep their order and reference, but save what they
      // filled in this time — coming back to add their needs is the usual
      // reason. A blank answer keeps the earlier one instead of wiping it.
      await client.query(
        `UPDATE course_orders
            SET industry  = coalesce($2, industry),
                biz_focus = CASE WHEN cardinality($3::text[]) > 0 THEN $3::text[] ELSE biz_focus END,
                note      = coalesce($4, note),
                attend    = coalesce($5, attend)
          WHERE id = $1::bigint`,
        [existing.rows[0].id, input.industry, input.bizFocus, input.note, input.attend ?? null],
      );
      await client.query("COMMIT");
      const { ref, status } = existing.rows[0];
      return { ref, status, existing: true };
    }

    const taken = await client.query<{ n: string }>(
      `SELECT count(*)::text AS n FROM course_orders WHERE course = $1 AND status IN ('pending', 'paid')`,
      [input.course],
    );
    const open = Number(taken.rows[0].n) < input.cap;
    const status: CourseOrder["status"] = !open ? "waitlist" : input.free ? "paid" : "pending";

    // A cancelled order for the same person is reopened rather than duplicated
    // (the unique index allows one row per person per class).
    const saved = await client.query<{ ref: string; status: CourseOrder["status"] }>(
      `INSERT INTO course_orders (course, signup_id, name, wechat, industry, biz_focus, note, ref, status, paid_at, attend)
       VALUES ($1, $2::bigint, $3, $4, $5, $6::text[], $7, $8, $9, CASE WHEN $9 = 'paid' THEN now() END, $10)
       ON CONFLICT (course, lower(regexp_replace(wechat, '\\s+', '', 'g')))
       DO UPDATE SET status = EXCLUDED.status, name = EXCLUDED.name, industry = EXCLUDED.industry,
                     biz_focus = EXCLUDED.biz_focus, note = EXCLUDED.note, signup_id = EXCLUDED.signup_id,
                     created_at = now(), paid_at = EXCLUDED.paid_at, attend = EXCLUDED.attend
       RETURNING ref, status`,
      [input.course, input.signupId, input.name, input.wechat, input.industry, input.bizFocus, input.note, input.ref, status, input.attend ?? null],
    );
    await client.query("COMMIT");
    return { ...saved.rows[0], existing: false };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

/** One order by its payment reference, for the "how to pay" view. */
export type CourseOrderByRef = {
  ref: string;
  status: CourseOrder["status"];
  course: string;
  name: string;
  claimed: boolean;
  signup_id: string | null;
  stripe_session: string | null;
  /** When it was paid; null until then. Tells /join which cohort a 4-week order is in. */
  paid_at: Date | null;
  /** In the room or online; null when never asked. */
  attend: Attend | null;
  /** Has a paid order for an earlier class, so this one is a refresher (`PAST_CLASS_IDS`). */
  refresher: boolean;
};

export async function getCourseOrderByRef(ref: string): Promise<CourseOrderByRef | null> {
  await ensureSchema();
  const result = await getPool().query<CourseOrderByRef>(
    `SELECT ref, status, course, name, claimed_at IS NOT NULL AS claimed, signup_id::text AS signup_id, stripe_session, paid_at, attend,
            ${TOOK_CLASS_SQL("o")} AS refresher
       FROM course_orders o WHERE ref = $1`,
    [ref],
  );
  return result.rows[0] ?? null;
}

/**
 * "I've transferred": records when, for a pending order only. Returns whether
 * the reference belongs to a pending order. Never marks anything paid.
 */
export async function claimCourseTransfer(ref: string): Promise<boolean> {
  await ensureSchema();
  const result = await getPool().query(
    `UPDATE course_orders SET claimed_at = coalesce(claimed_at, now()) WHERE ref = $1 AND status = 'pending'`,
    [ref],
  );
  return (result.rowCount ?? 0) > 0;
}

/** Every order for a class, newest first, for /admin. */
/** How many orders for a class are paid — for "places left" on /class. */
export async function countPaidCourseOrders(course: string): Promise<number> {
  await ensureSchema();
  const result = await getPool().query<{ n: number }>(`SELECT count(*)::int AS n FROM course_orders WHERE course = $1 AND status = 'paid'`, [course]);
  return result.rows[0]?.n ?? 0;
}

export async function listCourseOrders(course: string): Promise<CourseOrder[]> {
  await ensureSchema();
  const result = await getPool().query<CourseOrder>(
    `SELECT id::text AS id, signup_id::text AS signup_id, name, wechat, industry, biz_focus, note, ref, status,
            to_char(created_at AT TIME ZONE 'Australia/Sydney', 'MM-DD HH24:MI') AS created_at,
            to_char(paid_at AT TIME ZONE 'Australia/Sydney', 'MM-DD HH24:MI') AS paid_at,
            to_char(claimed_at AT TIME ZONE 'Australia/Sydney', 'MM-DD HH24:MI') AS claimed_at,
            attend,
            ${TOOK_CLASS_SQL("o")} AS refresher
       FROM course_orders o WHERE course = $1 ORDER BY created_at DESC`,
    [course],
  );
  return result.rows;
}

/** Marks an order paid, cancelled, or back to pending. */
export async function setCourseOrderStatus(id: string, status: "pending" | "paid" | "cancelled"): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `UPDATE course_orders SET status = $2, paid_at = CASE WHEN $2 = 'paid' THEN now() ELSE NULL END WHERE id = $1::bigint`,
    [id, status],
  );
}

/* ── Feedback ──────────────────────────────────────────────────────────── */

export type FeedbackInput = {
  session: string;
  /** 1-5, already validated by the route. Null when skipped. */
  rating: number | null;
  /** 'yes' | 'maybe' | 'no', already whitelisted by the route. Null when skipped. */
  recommend: string | null;
  best: string | null;
  better: string | null;
  name: string | null;
  /** Optional, and only useful together with a name. */
  wechat: string | null;
  /** Ticked "have James look at my business" (2026-11-19). */
  wantsCall: boolean;
  lang: string;
};

/**
 * Stores one form.
 *
 * No upsert and no unique index, because there is no identity to key on: the
 * form is anonymous. Two submissions are two rows, and the guard against a
 * double tap is the rate limit in the route — which is the same trade the
 * Wharf makes, and the right way round for a form where a lost answer costs
 * more than a duplicate one.
 */
export async function saveFeedback(input: FeedbackInput): Promise<void> {
  await ensureSchema();

  await getPool().query(
    `INSERT INTO feedback (session, rating, recommend, best, better, name, wechat, lang, wants_call)
     VALUES ($1::date, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      input.session,
      input.rating,
      input.recommend,
      input.best,
      input.better,
      input.name,
      input.wechat,
      input.lang,
      input.wantsCall,
    ],
  );
}

export type FeedbackRecord = {
  id: string;
  session: string;
  rating: number | null;
  recommend: string | null;
  best: string | null;
  better: string | null;
  name: string | null;
  wechat: string | null;
  lang: string | null;
  /** Ticked "have James look at my business". */
  wants_call: boolean;
  /** Sydney date and time, for the organiser's table. */
  created_at: string;
};

/**
 * Every form, newest first — or just one session's when `session` is given.
 *
 * Read in full rather than paged: this is an admin page, the volume is one
 * room's worth per week, and the summary across sessions is computed from the
 * same rows (`summarise` in `feedback.ts`) so that the totals on the page and
 * the sentences under them can never disagree about what was said.
 */
export async function listFeedback(session?: string): Promise<FeedbackRecord[]> {
  await ensureSchema();

  const result = await getPool().query<FeedbackRecord>(
    `SELECT id::text AS id,
            to_char(session, 'YYYY-MM-DD') AS session,
            rating, recommend, best, better, name, wechat, lang, wants_call,
            to_char(created_at AT TIME ZONE 'Australia/Sydney', 'YYYY-MM-DD HH24:MI') AS created_at
       FROM feedback
      WHERE $1::date IS NULL OR session = $1::date
      ORDER BY session DESC, created_at DESC, id DESC`,
    [session ?? null],
  );

  return result.rows;
}

export type OrderInput = {
  /** The row this phone already owns, from its signed cookie. Null for a new order. */
  id: string | null;
  session: string;
  name: string;
  wechat: string | null;
  itemId: string;
  itemLabel: string;
  size: string | null;
  priceCents: number;
  note: string | null;
  lang: string;
};

/**
 * Saves a drink order and returns its id.
 *
 * With an id, the same phone is changing its mind: the row is updated in
 * place, so ordering twice leaves one line on the sheet rather than two. The
 * update is also bound to the session, so a cookie from last week cannot
 * rewrite last week's order from this week's page — it falls through to an
 * insert instead.
 */
export async function saveOrder(input: OrderInput): Promise<string> {
  await ensureSchema();

  const values = [
    input.session,
    input.name,
    input.wechat,
    input.itemId,
    input.itemLabel,
    input.size,
    input.priceCents,
    input.note,
    input.lang,
  ];

  if (input.id) {
    const updated = await getPool().query<{ id: string }>(
      `UPDATE drink_orders
          SET name = $2, wechat = $3, item_id = $4, item_label = $5, size = $6,
              price_cents = $7, note = $8, lang = $9, updated_at = now()
        WHERE id = $10::bigint AND session = $1::date
        RETURNING id::text AS id`,
      [...values, input.id],
    );

    if (updated.rows[0]) return updated.rows[0].id;
  }

  const inserted = await getPool().query<{ id: string }>(
    `INSERT INTO drink_orders (session, name, wechat, item_id, item_label, size, price_cents, note, lang)
     VALUES ($1::date, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id::text AS id`,
    values,
  );

  return inserted.rows[0].id;
}

export type OrderRecord = {
  id: string;
  session: string;
  name: string;
  wechat: string | null;
  item_id: string;
  label: string;
  size: string | null;
  cents: number;
  note: string | null;
  /** Sydney date and time of the last change, for the organiser's table. */
  updated_at: string;
};

const ORDER_COLUMNS = `
  id::text AS id,
  to_char(session, 'YYYY-MM-DD') AS session,
  name, wechat, item_id, item_label AS label, size, price_cents AS cents, note,
  to_char(updated_at AT TIME ZONE 'Australia/Sydney', 'YYYY-MM-DD HH24:MI') AS updated_at`;

/** Every order for one session, oldest first — the order they came in. */
export async function listOrders(session: string): Promise<OrderRecord[]> {
  await ensureSchema();

  const result = await getPool().query<OrderRecord>(
    `SELECT ${ORDER_COLUMNS} FROM drink_orders WHERE session = $1::date ORDER BY created_at, id`,
    [session],
  );

  return result.rows;
}

/** One order, only if it belongs to `session`. */
export async function getOrder(id: string, session: string): Promise<OrderRecord | null> {
  await ensureSchema();

  const result = await getPool().query<OrderRecord>(
    `SELECT ${ORDER_COLUMNS} FROM drink_orders WHERE id = $1::bigint AND session = $2::date`,
    [id, session],
  );

  return result.rows[0] ?? null;
}

/** The organiser removing a line: a duplicate, a test, or somebody who is not coming. */
export async function deleteOrder(id: string): Promise<void> {
  await ensureSchema();
  await getPool().query(`DELETE FROM drink_orders WHERE id = $1::bigint`, [id]);
}

/** The Q&A shortlist for one session, in display order. Empty when none has been entered. */
export async function getSessionQuestions(session: string): Promise<SessionQuestion[]> {
  await ensureSchema();

  const result = await getPool().query<{ questions: SessionQuestion[] }>(
    `SELECT questions FROM session_questions WHERE session = $1::date`,
    [session],
  );

  return result.rows[0]?.questions ?? [];
}

/** Replaces one session's shortlist. An empty list clears it. */
export async function saveSessionQuestions(session: string, questions: SessionQuestion[]): Promise<void> {
  await ensureSchema();

  await getPool().query(
    `INSERT INTO session_questions (session, questions, updated_at)
     VALUES ($1::date, $2::jsonb, now())
     ON CONFLICT (session) DO UPDATE SET questions = EXCLUDED.questions, updated_at = now()`,
    [session, JSON.stringify(questions)],
  );
}

/**
 * The organiser giving a waitlisted person their place: the session moves from
 * `waitlist` to `sessions` on that row. Idempotent — promoting someone already
 * booked changes nothing. It is allowed to take the session over the cap: that
 * is the organiser's call, made with the list in front of them.
 */
export async function promoteFromWaitlist(signupId: string, session: string): Promise<void> {
  await ensureSchema();

  await getPool().query(
    `UPDATE signups
        SET sessions = ARRAY(SELECT DISTINCT unnest(sessions || ARRAY[$2::date]) ORDER BY 1),
            waitlist = array_remove(waitlist, $2::date),
            waitlist_since = waitlist_since - ($2::date::text),
            updated_at = now()
      WHERE id = $1::bigint`,
    [signupId, session],
  );
}

/**
 * Puts the right WeChat ID on a signup, keeping the old value as one this
 * person used to go by (`wechat_former`), so it still finds them.
 *
 * For the ID box filled with a nickname — the organiser learns the real ID in
 * the group and fixes it here, instead of in a private correction list that
 * every export had to be run through again. One transaction.
 *
 * Refuses, and says whose, when another signup already holds the new ID: that
 * is the same person signed up twice, and merging is a separate decision
 * (`mergeSignups`).
 */
export async function correctWechat(
  id: string,
  wechat: string,
): Promise<{ ok: true } | { ok: false; reason: "taken"; takenBy: string } | { ok: false; reason: "missing" }> {
  await ensureSchema();

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    try {
      const taken = await client.query<{ name: string }>(
        `SELECT name FROM signups WHERE lower(wechat) = lower($2) AND id <> $1::bigint LIMIT 1`,
        [id, wechat],
      );
      if (taken.rows[0]) {
        await client.query("ROLLBACK");
        return { ok: false, reason: "taken", takenBy: taken.rows[0].name };
      }

      const updated = await client.query(
        `UPDATE signups
            SET wechat_former = CASE
                  WHEN wechat IS NULL OR lower(wechat) = lower($2) THEN wechat_former
                  ELSE ARRAY(SELECT DISTINCT unnest(wechat_former || ARRAY[wechat]))
                END,
                wechat = $2,
                updated_at = now()
          WHERE id = $1::bigint`,
        [id, wechat],
      );

      await client.query("COMMIT");
      return updated.rowCount ? { ok: true } : { ok: false, reason: "missing" };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  } finally {
    client.release();
  }
}

/**
 * Folds one signup into another: the same person, signed up twice.
 *
 * `keep` gains the other row's sessions, waitlist, former WeChat values (and
 * its WeChat ID, when different), and email when it has none; check-ins move
 * across (a session both rows checked into stays one check-in), and so does a
 * member card when `keep` has none. Then the other row is deleted. One
 * transaction. Refuses when both rows have a card, since which card survives
 * is not a thing to guess.
 *
 * Only ever called from /admin, on pairs the organiser has confirmed are one
 * person — nothing here decides that two rows match.
 */
export async function mergeSignups(keep: string, drop: string): Promise<{ ok: true } | { ok: false; reason: string }> {
  await ensureSchema();
  if (keep === drop) return { ok: false, reason: "same" };

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    try {
      const rows = await client.query<{ id: string; email: string | null; wechat: string | null; has_card: boolean }>(
        `SELECT id::text AS id, email, wechat,
                EXISTS (SELECT 1 FROM members m WHERE m.signup_id = s.id) AS has_card
           FROM signups s WHERE id IN ($1::bigint, $2::bigint) FOR UPDATE`,
        [keep, drop],
      );
      const kept = rows.rows.find((row) => row.id === keep);
      const dropped = rows.rows.find((row) => row.id === drop);
      if (!kept || !dropped) {
        await client.query("ROLLBACK");
        return { ok: false, reason: "missing" };
      }
      if (kept.has_card && dropped.has_card) {
        await client.query("ROLLBACK");
        return { ok: false, reason: "two-cards" };
      }

      // Check-ins: move, except where `keep` already checked in to that session.
      await client.query(
        `UPDATE checkins SET signup_id = $1::bigint
          WHERE signup_id = $2::bigint
            AND session NOT IN (SELECT session FROM checkins WHERE signup_id = $1::bigint)`,
        [keep, drop],
      );
      if (dropped.has_card) {
        await client.query(`UPDATE members SET signup_id = $1::bigint WHERE signup_id = $2::bigint`, [keep, drop]);
      }

      // Dinner seats: move, except a Thursday `keep` already has one for. When
      // both have one, a paid seat wins over an unpaid one.
      await client.query(
        `DELETE FROM dinner_orders k USING dinner_orders d
          WHERE k.signup_id = $1::bigint AND d.signup_id = $2::bigint AND k.session = d.session
            AND k.status <> 'paid' AND d.status = 'paid'`,
        [keep, drop],
      );
      await client.query(
        `UPDATE session_shares SET signup_id = $1::bigint
          WHERE signup_id = $2::bigint
            AND session NOT IN (SELECT session FROM session_shares WHERE signup_id = $1::bigint)`,
        [keep, drop],
      );
      await client.query(
        `UPDATE dinner_orders SET signup_id = $1::bigint
          WHERE signup_id = $2::bigint
            AND session NOT IN (SELECT session FROM dinner_orders WHERE signup_id = $1::bigint)`,
        [keep, drop],
      );

      // Tuesday fees: move, except a Tuesday `keep` already has one for. When
      // both have one, the settled one wins: `keep`'s pending fee gives way to
      // the other row's paid or waived one, rather than a payment being lost.
      await client.query(
        `DELETE FROM session_fees k USING session_fees d
          WHERE k.signup_id = $1::bigint AND d.signup_id = $2::bigint AND k.session = d.session
            AND k.status = 'pending' AND d.status IN ('paid', 'waived')`,
        [keep, drop],
      );
      await client.query(
        `UPDATE session_fees SET signup_id = $1::bigint
          WHERE signup_id = $2::bigint
            AND session NOT IN (SELECT session FROM session_fees WHERE signup_id = $1::bigint)`,
        [keep, drop],
      );

      // The organiser's notes on the person, before the delete below cascades
      // them away. Lists are joined; a single value on `keep` wins and the
      // other row's fills a gap; two standing notes are both kept.
      await client.query(
        `INSERT INTO person_profiles (signup_id, roles, level, industry, tags, resources, note)
         SELECT $1::bigint, roles, level, industry, tags, resources, note FROM person_profiles WHERE signup_id = $2::bigint
         ON CONFLICT (signup_id) DO UPDATE SET
           roles     = ARRAY(SELECT DISTINCT r FROM unnest(person_profiles.roles || EXCLUDED.roles) AS r ORDER BY 1),
           level     = COALESCE(person_profiles.level, EXCLUDED.level),
           industry  = COALESCE(person_profiles.industry, EXCLUDED.industry),
           tags      = person_profiles.tags || ARRAY(SELECT t FROM unnest(EXCLUDED.tags) AS t
                         WHERE lower(t) NOT IN (SELECT lower(x) FROM unnest(person_profiles.tags) AS x)),
           resources = person_profiles.resources || ARRAY(SELECT t FROM unnest(EXCLUDED.resources) AS t
                         WHERE lower(t) NOT IN (SELECT lower(x) FROM unnest(person_profiles.resources) AS x)),
           note      = CASE WHEN person_profiles.note IS NOT NULL AND EXCLUDED.note IS NOT NULL
                            THEN person_profiles.note || E'\\n' || EXCLUDED.note
                            ELSE COALESCE(person_profiles.note, EXCLUDED.note) END,
           updated_at = now()`,
        [keep, drop],
      );
      await client.query(
        `INSERT INTO person_session_notes (signup_id, session, note)
         SELECT $1::bigint, session, note FROM person_session_notes WHERE signup_id = $2::bigint
         ON CONFLICT (signup_id, session) DO UPDATE SET
           note = person_session_notes.note || E'\\n' || EXCLUDED.note, updated_at = now()`,
        [keep, drop],
      );

      // Read what to carry over, then delete the row before writing it onto
      // `keep`, so the unique email/WeChat indexes never see both at once.
      const other = await client.query<{ sessions: string[]; waitlist: string[]; since: Record<string, string>; former: string[]; email: string | null; wechat: string | null; openid: string | null; wechat_name: string | null }>(
        `DELETE FROM signups WHERE id = $1::bigint
          RETURNING ARRAY(SELECT to_char(d, 'YYYY-MM-DD') FROM unnest(sessions) d) AS sessions,
                    ARRAY(SELECT to_char(d, 'YYYY-MM-DD') FROM unnest(waitlist) d) AS waitlist,
                    waitlist_since AS since, wechat_former AS former, email, wechat, wechat_openid AS openid, wechat_name`,
        [drop],
      );
      const o = other.rows[0];

      await client.query(
        `UPDATE signups SET
            sessions = ARRAY(SELECT DISTINCT unnest(sessions || $2::date[]) ORDER BY 1),
            -- Waitlisted on one row but booked on the other is booked.
            waitlist = ARRAY(SELECT DISTINCT w FROM unnest(waitlist || $3::date[]) AS w
                              WHERE NOT (w = ANY(sessions || $2::date[])) ORDER BY 1),
            wechat_former = ARRAY(SELECT DISTINCT f FROM unnest(
                              wechat_former || $4::text[] ||
                              CASE WHEN $5::text IS NOT NULL AND lower($5) IS DISTINCT FROM lower(wechat)
                                   THEN ARRAY[$5::text] ELSE '{}'::text[] END) AS f
                              WHERE f IS NOT NULL AND lower(f) IS DISTINCT FROM lower(wechat)),
            email = COALESCE(email, $6),
            -- A WeChat login tied to the dropped row moves with it (deleted
            -- above, so the unique index is free).
            wechat_openid = COALESCE(wechat_openid, $8),
            -- A group display name from a bot sign-up (2026-11-18) fills a gap.
            wechat_name = COALESCE(wechat_name, $9),
            -- The earlier of the two join times for a session both rows waited
            -- on. Keys for sessions no longer waited on are dropped at read time.
            waitlist_since = COALESCE((
              SELECT jsonb_object_agg(k, to_jsonb(t))
                FROM (SELECT k, min(v::timestamptz) AS t
                        FROM (SELECT key AS k, value #>> '{}' AS v FROM jsonb_each(waitlist_since)
                              UNION ALL
                              SELECT key, value #>> '{}' FROM jsonb_each($7::jsonb)) AS both_rows
                       GROUP BY k) AS merged), '{}'::jsonb),
            updated_at = now()
          WHERE id = $1::bigint`,
        [keep, o.sessions, o.waitlist, o.former, o.wechat, o.email, JSON.stringify(o.since ?? {}), o.openid ?? null, o.wechat_name ?? null],
      );

      await client.query("COMMIT");
      return { ok: true };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  } finally {
    client.release();
  }
}

/** One person's own signup, as /my shows it back to them. */
export type MySignup = {
  id: string;
  name: string;
  sessions: string[];
  /** Waitlisted sessions, each with this person's place in the queue. */
  waitlist: { session: string; position: number }[];
};

/**
 * Finds the signup for a WeChat ID, but only when the name matches as well.
 *
 * The same pair — and the same name rule, `sameSignupName` — that decides
 * whether a signup may rewrite a profile, so /my is no easier to get into than
 * editing a card. Returns null for both "no such WeChat ID" and "wrong name":
 * the page says the same thing either way.
 */
export async function findMySignup(name: string, wechat: string): Promise<(MySignup & { exactName: boolean }) | { nameHint: string } | null> {
  await ensureSchema();

  // The current ID first, then any value they used to go by (wechat_former);
  // either way the name has to agree, so a shared nickname finds nobody else.
  const found = await getPool().query<{ id: string; name: string; current: boolean }>(
    `SELECT id::text AS id, name, coalesce(lower(wechat) = lower($1), false) AS current FROM signups
      WHERE lower(wechat) = lower($1)
         OR EXISTS (SELECT 1 FROM unnest(wechat_former) AS f WHERE lower(f) = lower($1))
      ORDER BY (lower(wechat) = lower($1)) DESC NULLS LAST, id
      LIMIT 5`,
    [wechat],
  );
  const row = found.rows.find((candidate) => sameSignupName(name, candidate.name));
  // The WeChat ID is on file but under another name — usually a Chinese name
  // typed now against an English one typed then (2026-09-28). Say so, with
  // just enough of the name on file to jog a memory (`nameHint`), instead of
  // a flat "not found" that reads as "you never signed up".
  // Only for the current ID, which is unique to one person. A former value is
  // often a nickname several people share, and a hint there would be a hint
  // about a stranger.
  if (!row) {
    const holder = found.rows.find((candidate) => candidate.current);
    return holder ? { nameHint: nameHint(holder.name) } : null;
  }

  const mine = await getMySignup(row.id);
  return mine ? { ...mine, exactName: exactSignupName(name, row.name) } : null;
}

/**
 * A signup by id, with its place in each waitlist.
 *
 * Place is by when they joined that session's waitlist (`waitlist_since`),
 * earliest first — the order /admin lists it in, so "you are third" here is
 * third on the organiser's screen too.
 */
export async function getMySignup(id: string): Promise<MySignup | null> {
  await ensureSchema();

  const result = await getPool().query<{ id: string; name: string; sessions: string[]; waitlist: { session: string; position: number }[] | null }>(
    `SELECT s.id::text AS id, s.name,
            ARRAY(SELECT to_char(d, 'YYYY-MM-DD') FROM unnest(s.sessions) AS d ORDER BY d) AS sessions,
            (SELECT json_agg(json_build_object(
                      'session', to_char(w, 'YYYY-MM-DD'),
                      'position', (SELECT count(*) FROM signups o
                                    WHERE w = ANY(o.waitlist)
                                      AND (COALESCE((o.waitlist_since ->> w::text)::timestamptz, o.created_at), o.id)
                                          <= (COALESCE((s.waitlist_since ->> w::text)::timestamptz, s.created_at), s.id)))
                    ORDER BY w)
               FROM unnest(s.waitlist) AS w) AS waitlist
       FROM signups s
      WHERE s.id = $1::bigint`,
    [id],
  );

  const row = result.rows[0];
  if (!row) return null;
  // Waitlist wins: a session in both arrays was put there by a startup backfill
  // that booked waitlisted rows (see ensureSchema, removed 2026-09-28). The
  // schema repair clears it; this keeps a stray one from reading as booked.
  const waitlisted = new Set((row.waitlist ?? []).map((w) => w.session));
  return {
    id: row.id,
    name: row.name,
    sessions: row.sessions.filter((session) => !waitlisted.has(session)),
    waitlist: (row.waitlist ?? []).map((w) => ({ session: w.session, position: Number(w.position) })),
  };
}

/** The signup behind a member card, for showing "your Thursdays" on /me. */
export async function getMySignupForMember(memberId: string): Promise<MySignup | null> {
  await ensureSchema();
  const found = await getPool().query<{ signup_id: string }>(
    `SELECT signup_id::text AS signup_id FROM members WHERE id = $1::bigint`,
    [memberId],
  );
  return found.rows[0] ? getMySignup(found.rows[0].signup_id) : null;
}

/**
 * Takes one session off a signup, booked or waitlisted.
 *
 * One statement, so there is no read-then-write for two taps to race. Nobody
 * is moved up from the waitlist automatically: who gets a freed place is the
 * organiser's call, made on /admin (`promoteFromWaitlist`). The caller checks
 * the session is not in the past (`canChangeSession`).
 */
/**
 * Puts one signup down for `to` — booked, or on the waitlist when it is full —
 * and, when `from` is given, takes that session off in the same transaction.
 *
 * One transaction because a move is two writes: done as two statements, a
 * failure between them left someone with their old Thursday cancelled and no
 * new one, while the page said "that did not go through" (2026-09-28 review).
 *
 * The count excludes this signup, and someone already booked stays booked —
 * the same `admission` rule the signup form uses. Like the form, the count is
 * not locked against other signups: two people taking the fortieth place in
 * the same instant can both get it, which a soft cap can afford.
 */
export async function moveSessionFor(
  signupId: string,
  from: string | null,
  to: string,
): Promise<"booked" | "waitlist"> {
  await ensureSchema();

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    try {
      if (from) {
        await client.query(
          `UPDATE signups
              SET sessions = array_remove(sessions, $2::date),
                  waitlist = array_remove(waitlist, $2::date),
                  waitlist_since = waitlist_since - ($2::date::text),
                  updated_at = now()
            WHERE id = $1::bigint`,
          [signupId, from],
        );
      }

      const counted = await client.query<{ count: string; already: boolean }>(
        `SELECT count(*) FILTER (WHERE id <> $2::bigint)::text AS count,
                coalesce(bool_or(id = $2::bigint), false) AS already
           FROM signups
          WHERE $1::date = ANY(sessions)`,
        [to, signupId],
      );
      const already = counted.rows[0]?.already ?? false;
      // Someone already holding the place keeps it.
      const result = admission(Number(counted.rows[0]?.count ?? 0), already, capFor(to));

      await client.query(
        result === "booked"
          ? `UPDATE signups
                SET sessions = ARRAY(SELECT DISTINCT unnest(sessions || ARRAY[$2::date]) ORDER BY 1),
                    waitlist = array_remove(waitlist, $2::date),
                    waitlist_since = waitlist_since - ($2::date::text),
                    updated_at = now()
              WHERE id = $1::bigint`
          : `UPDATE signups
                SET waitlist = ARRAY(SELECT DISTINCT unnest(waitlist || ARRAY[$2::date]) ORDER BY 1),
                    waitlist_since = waitlist_since || jsonb_build_object($2::date::text,
                                       COALESCE(waitlist_since -> ($2::date::text), to_jsonb(now()))),
                    updated_at = now()
              WHERE id = $1::bigint`,
        [signupId, to],
      );

      await client.query("COMMIT");
      return result;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  } finally {
    client.release();
  }
}

/**
 * Puts one signup down for one more session — booked, or on the waitlist when
 * the session is full — and says which.
 *
 * The count excludes this signup, and someone already booked stays booked, the
 * same `admission` rule the signup form uses. Like the form, the count and the
 * write are two statements: two people taking the fortieth place in the same
 * instant can both get it, which a soft cap can afford.
 */
export async function addSessionFor(signupId: string, session: string): Promise<"booked" | "waitlist"> {
  await ensureSchema();
  const pool = getPool();

  const counted = await pool.query<{ count: string; already: boolean }>(
    `SELECT count(*) FILTER (WHERE id <> $2::bigint)::text AS count,
            coalesce(bool_or(id = $2::bigint), false) AS already
       FROM signups
      WHERE $1::date = ANY(sessions)`,
    [session, signupId],
  );
  const result = admission(Number(counted.rows[0]?.count ?? 0), counted.rows[0]?.already ?? false, capFor(session));

  await pool.query(
    result === "booked"
      ? `UPDATE signups
            SET sessions = ARRAY(SELECT DISTINCT unnest(sessions || ARRAY[$2::date]) ORDER BY 1),
                waitlist = array_remove(waitlist, $2::date),
                updated_at = now()
          WHERE id = $1::bigint`
      : `UPDATE signups
            SET waitlist = ARRAY(SELECT DISTINCT unnest(waitlist || ARRAY[$2::date]) ORDER BY 1),
                updated_at = now()
          WHERE id = $1::bigint`,
    [signupId, session],
  );

  return result;
}

export async function cancelSession(signupId: string, session: string): Promise<void> {
  await ensureSchema();

  await getPool().query(
    `UPDATE signups
        SET sessions = array_remove(sessions, $2::date),
            waitlist = array_remove(waitlist, $2::date),
            waitlist_since = waitlist_since - ($2::date::text),
            venue_pledges = venue_pledges - ($2::date::text),
            updated_at = now()
      WHERE id = $1::bigint`,
    [signupId, session],
  );
  // What hung off that morning goes with it (2026-10-15): not picked to open,
  // no drink waiting at the bar, and an unpaid dinner seat freed. A paid seat
  // stays: it is not refunded, and can be passed to someone else.
  await getPool().query(`DELETE FROM session_shares WHERE signup_id = $1::bigint AND session = $2::date`, [signupId, session]);
  await getPool().query(
    `DELETE FROM drink_orders d USING signups g
      WHERE g.id = $1::bigint AND d.session = $2::date AND g.wechat IS NOT NULL AND lower(d.wechat) = lower(g.wechat)`,
    [signupId, session],
  );
  await getPool().query(
    `UPDATE dinner_orders SET status = 'cancelled' WHERE signup_id = $1::bigint AND session = $2::date AND status IN ('pending', 'waitlist')`,
    [signupId, session],
  );
}


/* =============================================================================
   /play's weekly board
============================================================================= */

/** A point to write down: the room's `RoomAward` plus the week it counts for. */
export type PlayAward = {
  week: string;
  player: string;
  name: string | null;
  slug: string | null;
  guest: [number, number] | null;
  reason: string;
  ref: string;
  points: number;
};

/** Writes awards; a repeat of one already written is skipped. Returns how many were new. */
export async function awardPoints(awards: readonly PlayAward[]): Promise<number> {
  if (awards.length === 0) return 0;
  await ensureSchema();
  let inserted = 0;
  for (const award of awards) {
    const result = await getPool().query(
      `INSERT INTO play_points (week, player, name, slug, guest, reason, ref, points)
       VALUES ($1::date, $2, $3, $4, $5::int[], $6, $7, $8)
       ON CONFLICT (week, player, reason, ref) DO NOTHING`,
      [award.week, award.player, award.name, award.slug, award.guest, award.reason, award.ref, award.points],
    );
    inserted += result.rowCount ?? 0;
  }
  return inserted;
}

/**
 * A daily task, capped at `max` a day in the same statement that inserts it.
 *
 * ⚠️ The count and the insert are one statement but not serialised: two
 * *different* tasks submitted at the same instant can both see "under the
 * cap". Harmless while there are exactly `max` tasks a day (state.ts), since
 * each is unique per day anyway. If that ever changes, take a per-player
 * advisory lock here first.
 */
export async function awardDailyTask(award: PlayAward, day: string, max: number): Promise<boolean> {
  await ensureSchema();
  const result = await getPool().query(
    `INSERT INTO play_points (week, player, name, slug, guest, reason, ref, points)
     SELECT $1::date, $2, $3, $4, $5::int[], 'daily', $6, $7
      WHERE (SELECT count(*) FROM play_points
              WHERE player = $2 AND reason = 'daily' AND ref LIKE $8 || ':%') < $9
     ON CONFLICT (week, player, reason, ref) DO NOTHING`,
    [award.week, award.player, award.name, award.slug, award.guest, award.ref, award.points, day, max],
  );
  return (result.rowCount ?? 0) > 0;
}

/** Days this player has logged in on, newest first — enough for a streak. */
export async function playLoginDays(player: string): Promise<string[]> {
  await ensureSchema();
  const result = await getPool().query<{ ref: string }>(
    `SELECT ref FROM play_points WHERE player = $1 AND reason = 'login' ORDER BY ref DESC LIMIT 60`,
    [player],
  );
  return result.rows.map((row) => row.ref);
}

export type BoardRow = {
  player: string;
  name: string | null;
  slug: string | null;
  guest: [number, number] | null;
  points: number;
  /** Points by reason, for "where my points came from". */
  by: Record<string, number>;
};

/**
 * Everyone with points this week, highest first; ties go to whoever got there
 * first. The newest name for a player is used, so a card renamed mid-week
 * shows its new name.
 */
export async function weeklyBoard(week: string): Promise<BoardRow[]> {
  await ensureSchema();
  const result = await getPool().query<BoardRow & { points: string; reached: string }>(
    `SELECT player,
            -- A member's name only while their card would show on the wall
            -- right now: hidden or unpublished mid-week, they drop to "a
            -- member" at once rather than at Monday's reset (2026-09-28 review).
            CASE WHEN player LIKE 'm:%' AND NOT EXISTS (
                   SELECT 1 FROM members mm
                    WHERE 'm:' || mm.id::text = p.player AND mm.published_at IS NOT NULL AND NOT mm.hidden)
                 THEN NULL
                 ELSE (array_agg(name ORDER BY created_at DESC))[1] END AS name,
            CASE WHEN player LIKE 'm:%' AND NOT EXISTS (
                   SELECT 1 FROM members mm
                    WHERE 'm:' || mm.id::text = p.player AND mm.published_at IS NOT NULL AND NOT mm.hidden)
                 THEN NULL
                 ELSE (array_agg(slug ORDER BY created_at DESC))[1] END AS slug,
            -- A subquery, not array_agg(...)[1]: aggregating int[] makes a
            -- two-dimensional array, and [1] of that is NULL.
            (SELECT q.guest FROM play_points q
              WHERE q.week = $1::date AND q.player = p.player
              ORDER BY q.created_at DESC LIMIT 1) AS guest,
            sum(points)::text AS points,
            (SELECT jsonb_object_agg(reason, total) FROM (
               SELECT reason, sum(points) AS total FROM play_points q
                WHERE q.week = $1::date AND q.player = p.player GROUP BY reason) AS by_reason) AS by,
            max(created_at)::text AS reached
       FROM play_points p
      WHERE week = $1::date
      GROUP BY player
      ORDER BY sum(points) DESC, max(created_at) ASC`,
    [week],
  );
  return result.rows.map((row) => ({ ...row, points: Number(row.points), by: row.by ?? {} }));
}

/** Whether a member was checked in, on the wall, at a session in this week (Mon–Sun). */
export async function memberAttendedWeek(memberId: string, week: string): Promise<string | null> {
  await ensureSchema();
  const result = await getPool().query<{ session: string }>(
    `SELECT to_char(c.session, 'YYYY-MM-DD') AS session
       FROM members m JOIN checkins c ON c.signup_id = m.signup_id
      WHERE m.id = $1::bigint AND c.on_wall
        AND c.session >= $2::date AND c.session < $2::date + 7
      ORDER BY c.session LIMIT 1`,
    [memberId, week],
  );
  return result.rows[0]?.session ?? null;
}

// ── Session photos ─────────────────────────────────────────────────────
// Upload, review and serve. The rules (what counts as a photo, how many, from
// whom) live in session-photos.ts; these are only the statements.

/** A stored photo's metadata, never its bytes. */
export type SessionPhotoRow = {
  id: string;
  session: string;
  width: number;
  height: number;
  size: number;
  status: "pending" | "approved" | "rejected";
  created_at: Date;
};

/** How many photos are waiting for review, across every session. */
export async function countPendingPhotos(): Promise<number> {
  await ensureSchema();

  const result = await getPool().query<{ n: number }>(
    `SELECT count(*)::int AS n FROM session_photos WHERE status = 'pending'`,
  );
  return result.rows[0]?.n ?? 0;
}

/**
 * Stores an upload as pending, unless that would take the review queue past
 * `maxPending` — then stores nothing and answers "full".
 *
 * The count and the insert share a transaction behind an advisory lock, so
 * parallel uploads queue up here instead of all reading the same count and
 * all going through. One insert statement, so a batch is all or nothing.
 */
export async function saveSessionPhotos(
  session: string,
  photos: readonly { bytes: Buffer; width: number; height: number }[],
  maxPending: number,
): Promise<number | "full"> {
  await ensureSchema();

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    // Any fixed number works; it only has to be this one everywhere.
    await client.query("SELECT pg_advisory_xact_lock(hashtext('session_photos.pending'))");

    const pending = await client.query<{ n: number }>(
      `SELECT count(*)::int AS n FROM session_photos WHERE status = 'pending'`,
    );
    if ((pending.rows[0]?.n ?? 0) + photos.length > maxPending) {
      await client.query("ROLLBACK");
      return "full";
    }

    const result = await client.query(
      `INSERT INTO session_photos (session, image, width, height, size)
       SELECT $1::date, p.image, p.width, p.height, length(p.image)
         FROM unnest($2::bytea[], $3::int[], $4::int[]) AS p(image, width, height)`,
      [session, photos.map((p) => p.bytes), photos.map((p) => p.width), photos.map((p) => p.height)],
    );
    await client.query("COMMIT");
    return result.rowCount ?? 0;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Status, and the bytes only if this caller may have them: approved, or the
 * organiser asking. Decided in the query so a refused request reads nothing
 * heavy — see `servePhoto`, which still checks again.
 */
export async function getSessionPhoto(
  id: string,
  includeUnapproved: boolean,
): Promise<{ bytes: Buffer | null; status: string } | null> {
  await ensureSchema();

  const result = await getPool().query<{ image: Buffer | null; status: string }>(
    `SELECT CASE WHEN status = 'approved' OR $2::boolean THEN image END AS image, status
       FROM session_photos WHERE id = $1`,
    [id, includeUnapproved],
  );
  const row = result.rows[0];
  return row ? { bytes: row.image, status: row.status } : null;
}

/** The approved photos of one session, oldest first. Public. */
export async function listApprovedSessionPhotos(session: string): Promise<SessionPhotoRow[]> {
  await ensureSchema();

  const result = await getPool().query<SessionPhotoRow>(
    `SELECT id::text, to_char(session, 'YYYY-MM-DD') AS session, width, height, size, status, created_at
       FROM session_photos
      WHERE session = $1 AND status = 'approved'
      ORDER BY created_at, id`,
    [session],
  );
  return result.rows;
}

/** Everything still holding bytes, for /admin: the queue first, then what is live. */
export async function listPhotosForReview(): Promise<SessionPhotoRow[]> {
  await ensureSchema();

  const result = await getPool().query<SessionPhotoRow>(
    `SELECT id::text, to_char(session, 'YYYY-MM-DD') AS session, width, height, size, status, created_at
       FROM session_photos
      WHERE status IN ('pending', 'approved')
      ORDER BY (status = 'pending') DESC, session DESC, created_at, id`,
  );
  return result.rows;
}

/** Approve a waiting photo. Only a pending one: approving never revives a rejected row. */
export async function approveSessionPhoto(id: string): Promise<void> {
  await ensureSchema();

  await getPool().query(
    `UPDATE session_photos SET status = 'approved', reviewed_at = now() WHERE id = $1 AND status = 'pending'`,
    [id],
  );
}

/** Reject a photo, pending or already live: it stops showing and its bytes go. */
export async function rejectSessionPhoto(id: string): Promise<void> {
  await ensureSchema();

  await getPool().query(
    `UPDATE session_photos SET status = 'rejected', image = NULL, reviewed_at = now() WHERE id = $1`,
    [id],
  );
}

/**
 * Reject everything still waiting, in one go — the way out if the queue was
 * flooded. Returns how many were rejected.
 */
export async function rejectAllPendingPhotos(): Promise<number> {
  await ensureSchema();

  const result = await getPool().query(
    `UPDATE session_photos SET status = 'rejected', image = NULL, reviewed_at = now() WHERE status = 'pending'`,
  );
  return result.rowCount ?? 0;
}

/** Remove a photo and its row entirely. */
export async function deleteSessionPhoto(id: string): Promise<void> {
  await ensureSchema();

  await getPool().query(`DELETE FROM session_photos WHERE id = $1`, [id]);
}

/* =============================================================================
   The organiser's notes on people (2026-10-13, person-profile.ts)

   Every function here is for /admin pages only. Nothing public may read these
   tables — tests/person-profile.test.mts fails if anything outside the admin
   pages imports these functions.
============================================================================= */

/** One person on the tagging page for a session, with what they said and what has been noted. */
export type TaggingRow = {
  id: string;
  name: string;
  wechat: string | null;
  building: string | null;
  topic: string | null;
  ai_level: string | null;
  industry: string | null;
  /** What they said they came for, that morning or else most recently. */
  purpose: string | null;
  biz_focus: string[];
  demo_intent: string | null;
  checked_in: boolean;
  /** Mornings checked in to, this one included when they were there. */
  attended: number;
  /** Null until the organiser has tagged them at least once. */
  profile: PersonProfile | null;
  session_note: string | null;
};

type ProfileColumns = {
  p_roles: string[] | null;
  p_level: number | null;
  p_industry: string | null;
  p_tags: string[] | null;
  p_resources: string[] | null;
  p_note: string | null;
  tagged: boolean;
};

function profileFrom(row: ProfileColumns): PersonProfile | null {
  if (!row.tagged) return null;
  return {
    roles: (row.p_roles ?? []) as PersonRole[],
    level: (row.p_level ?? null) as PersonLevel | null,
    industry: row.p_industry,
    tags: row.p_tags ?? [],
    resources: row.p_resources ?? [],
    note: row.p_note,
  };
}

const PROFILE_SELECT = `
  p.roles AS p_roles, p.level AS p_level, p.industry AS p_industry,
  p.tags AS p_tags, p.resources AS p_resources, p.note AS p_note,
  (p.signup_id IS NOT NULL) AS tagged`;

/**
 * Everyone for one morning: signed up for it or checked in to it. Those who
 * checked in come first; the rest are the "signed up, not checked in" list,
 * since a check-in count is a floor — speakers often never scan.
 */
export async function listTaggingRoster(session: string): Promise<TaggingRow[]> {
  await ensureSchema();
  const result = await getPool().query<Omit<TaggingRow, "profile"> & ProfileColumns>(
    `SELECT g.id::text AS id, g.name, g.wechat, g.building, g.topic, g.ai_level, g.industry,
            COALESCE(g.purposes ->> ($1::date::text),
                     (SELECT value #>> '{}' FROM jsonb_each(g.purposes) ORDER BY key DESC LIMIT 1)) AS purpose,
            g.biz_focus, g.demo_intent,
            EXISTS (SELECT 1 FROM checkins c WHERE c.signup_id = g.id AND c.session = $1::date) AS checked_in,
            (SELECT count(*)::int FROM checkins c WHERE c.signup_id = g.id) AS attended,
            n.note AS session_note,
            ${PROFILE_SELECT}
       FROM signups g
       LEFT JOIN person_profiles p ON p.signup_id = g.id
       LEFT JOIN person_session_notes n ON n.signup_id = g.id AND n.session = $1::date
      WHERE $1::date = ANY(g.sessions)
         OR EXISTS (SELECT 1 FROM checkins c WHERE c.signup_id = g.id AND c.session = $1::date)
      ORDER BY checked_in DESC, g.name`,
    [session],
  );
  return result.rows.map(({ p_roles, p_level, p_industry, p_tags, p_resources, p_note, tagged, ...row }) => ({
    ...row,
    profile: profileFrom({ p_roles, p_level, p_industry, p_tags, p_resources, p_note, tagged }),
  }));
}

/** Past mornings worth tagging, newest first, with how many came and how many of those are tagged. */
export async function listTaggingSessions(today: string, limit = 12): Promise<{ session: string; attended: number; tagged: number }[]> {
  await ensureSchema();
  const result = await getPool().query<{ session: string; attended: number; tagged: number }>(
    `SELECT to_char(d, 'YYYY-MM-DD') AS session,
            (SELECT count(*)::int FROM checkins c WHERE c.session = d) AS attended,
            (SELECT count(*)::int FROM checkins c JOIN person_profiles p ON p.signup_id = c.signup_id
              WHERE c.session = d) AS tagged
       FROM (SELECT DISTINCT unnest(sessions) AS d FROM signups
             UNION SELECT DISTINCT session FROM checkins) AS dates
      WHERE d <= $1::date
      ORDER BY d DESC
      LIMIT $2`,
    [today, limit],
  );
  return result.rows;
}

/**
 * Saves one person's profile — the whole of it, every time, so two saves
 * arriving out of order still leave one consistent state — and, when a
 * session is given, that morning's one-line note (blank removes it).
 */
export async function savePersonProfile(input: {
  signupId: string;
  profile: PersonProfile;
  session: string | null;
  sessionNote: string | null;
}): Promise<void> {
  await ensureSchema();
  const { profile } = input;
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO person_profiles (signup_id, roles, level, industry, tags, resources, note, updated_at)
       VALUES ($1::bigint, $2::text[], $3, $4, $5::text[], $6::text[], $7, now())
       ON CONFLICT (signup_id) DO UPDATE SET
         roles = EXCLUDED.roles, level = EXCLUDED.level, industry = EXCLUDED.industry,
         tags = EXCLUDED.tags, resources = EXCLUDED.resources, note = EXCLUDED.note, updated_at = now()`,
      [input.signupId, profile.roles, profile.level, profile.industry, profile.tags, profile.resources, profile.note],
    );
    if (input.session) {
      if (input.sessionNote) {
        await client.query(
          `INSERT INTO person_session_notes (signup_id, session, note) VALUES ($1::bigint, $2::date, $3)
           ON CONFLICT (signup_id, session) DO UPDATE SET note = EXCLUDED.note, updated_at = now()`,
          [input.signupId, input.session, input.sessionNote],
        );
      } else {
        await client.query(`DELETE FROM person_session_notes WHERE signup_id = $1::bigint AND session = $2::date`, [
          input.signupId,
          input.session,
        ]);
      }
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

/** Every tag and resource used so far, with counts — the suggestions under the tag boxes. */
export async function listProfileTags(): Promise<{ tags: { value: string; count: number }[]; resources: { value: string; count: number }[] }> {
  await ensureSchema();
  const read = async (column: "tags" | "resources") =>
    (
      await getPool().query<{ value: string; count: number }>(
        `SELECT min(t) AS value, count(*)::int AS count
           FROM person_profiles, unnest(${column}) AS t
          GROUP BY lower(t) ORDER BY count(*) DESC, min(t)`,
      )
    ).rows;
  const [tags, resources] = await Promise.all([read("tags"), read("resources")]);
  return { tags, resources };
}

/** One tagged person for /admin/people. */
export type ProfiledPerson = PersonProfile & {
  id: string;
  name: string;
  wechat: string | null;
  building: string | null;
  /** Mornings checked in to, oldest first. */
  attended: string[];
  /** Every morning's one-line note, newest first. */
  session_notes: { session: string; note: string }[];
  updated_at: string;
};

/** Everyone who has been tagged, most recently tagged first. Filtering happens in the page (see `matchesFilter`). */
export async function listProfiledPeople(): Promise<ProfiledPerson[]> {
  await ensureSchema();
  const result = await getPool().query<
    Omit<ProfiledPerson, keyof PersonProfile> & ProfileColumns
  >(
    `SELECT g.id::text AS id, g.name, g.wechat, g.building,
            COALESCE((SELECT array_agg(to_char(c.session, 'YYYY-MM-DD') ORDER BY c.session)
                        FROM checkins c WHERE c.signup_id = g.id), '{}') AS attended,
            COALESCE((SELECT json_agg(json_build_object('session', to_char(n.session, 'YYYY-MM-DD'), 'note', n.note)
                                      ORDER BY n.session DESC)
                        FROM person_session_notes n WHERE n.signup_id = g.id), '[]'::json) AS session_notes,
            to_char(p.updated_at AT TIME ZONE 'Australia/Sydney', 'YYYY-MM-DD') AS updated_at,
            ${PROFILE_SELECT}
       FROM person_profiles p
       JOIN signups g ON g.id = p.signup_id
      ORDER BY p.updated_at DESC`,
  );
  return result.rows.map(({ p_roles, p_level, p_industry, p_tags, p_resources, p_note, tagged, ...row }) => ({
    ...row,
    ...(profileFrom({ p_roles, p_level, p_industry, p_tags, p_resources, p_note, tagged }) as PersonProfile),
  }));
}

/** How many people have checked in at least once but were never tagged — the backlog. */
export async function countUntaggedAttendees(): Promise<number> {
  await ensureSchema();
  const result = await getPool().query<{ n: number }>(
    `SELECT count(DISTINCT c.signup_id)::int AS n FROM checkins c
      WHERE NOT EXISTS (SELECT 1 FROM person_profiles p WHERE p.signup_id = c.signup_id)`,
  );
  return result.rows[0]?.n ?? 0;
}

/* =============================================================================
   Build Tuesday's fee (2026-10-14, tuesday-fee.ts)
============================================================================= */

/**
 * Whether this person is a member: a paid class order (the year-long
 * membership's entry), within a year of paying, matched by the signup it was
 * made from or by WeChat ID — the class form does not always know the signup.
 */
export async function isMember(signupId: string): Promise<boolean> {
  await ensureSchema();
  const result = await getPool().query<{ member: boolean }>(
    `SELECT EXISTS (
       SELECT 1 FROM course_orders o, signups g
        WHERE g.id = $1::bigint
          AND o.status = 'paid'
          AND ${memberActiveSql("o")}
          AND (o.signup_id = g.id
               OR (g.wechat IS NOT NULL AND lower(regexp_replace(o.wechat, '\\s+', '', 'g')) = lower(regexp_replace(g.wechat, '\\s+', '', 'g'))))
     ) AS member`,
    [signupId],
  );
  return result.rows[0]?.member ?? false;
}

/**
 * Whether this person holds a current YEARLY membership (the 10/25 class or
 * the yearly 共创会员), matched like isMember. Only those include a free AI+IP
 * class (`includesIpClass` in course.ts); the 4-week membership sold from
 * 2026-11-05 does not, so the class signup asks this, not isMember.
 */
export async function hasYearMembership(signupId: string): Promise<boolean> {
  await ensureSchema();
  const result = await getPool().query<{ member: boolean }>(
    `SELECT EXISTS (
       SELECT 1 FROM course_orders o, signups g
        WHERE g.id = $1::bigint
          AND o.status = 'paid'
          AND o.course IN (${MEMBER_COURSES_SQL})
          AND o.paid_at > now() - interval '${MEMBER_WINDOW}'
          AND (o.signup_id = g.id
               OR (g.wechat IS NOT NULL AND lower(regexp_replace(o.wechat, '\\s+', '', 'g')) = lower(regexp_replace(g.wechat, '\\s+', '', 'g'))))
     ) AS member`,
    [signupId],
  );
  return result.rows[0]?.member ?? false;
}

/**
 * Whether this person (by signup id, or by WeChat ID when given) already has
 * a paid order for an earlier class (`PAST_CLASS_IDS`). Such a person takes
 * the current class as a refresher, and a yearly member who has is no longer
 * signed up free (James 2026-11-18).
 */
export async function hasTakenClass(signupId: string | null, wechat: string): Promise<boolean> {
  await ensureSchema();
  const result = await getPool().query<{ took: boolean }>(
    `SELECT ${TOOK_CLASS_SQL("o")} AS took FROM (SELECT $1::bigint AS signup_id, $2::text AS wechat) o`,
    [signupId, wechat],
  );
  return result.rows[0]?.took ?? false;
}

/**
 * Whether this person may join an online Build Tuesday (from 2026-11-10): a
 * current 共创会员 of either kind, or on the 导师团. Nobody else — there is no
 * single ticket, and 共建者 are no longer let in free. Every place that shows
 * how to get into an online Tuesday asks this.
 */
export async function canJoinOnlineTuesday(signupId: string, session?: string): Promise<boolean> {
  // An open-trial Tuesday (2026-11-06) lets in anyone who signed up for it.
  if (session && isOpenTrialSession(session)) return true;
  await ensureSchema();
  const mentor = await getPool().query(`SELECT 1 FROM person_roles WHERE signup_id = $1::bigint AND role = 'mentor'`, [signupId]);
  return Boolean(mentor.rowCount) || (await isMember(signupId));
}

/**
 * Whether a WeChat ID already holds a paid membership within the year — for
 * /join, which must not sell a second year to someone who typed their ID
 * rather than being recognised (2026-11-02). Matched like isMember.
 */
export async function isMemberWechat(wechat: string): Promise<boolean> {
  await ensureSchema();
  const result = await getPool().query<{ member: boolean }>(
    `SELECT EXISTS (
       SELECT 1 FROM course_orders o
        WHERE o.status = 'paid'
          AND ${memberActiveSql("o")}
          AND lower(regexp_replace(o.wechat, '\\s+', '', 'g')) = lower(regexp_replace($1, '\\s+', '', 'g'))
     ) AS member`,
    [wechat],
  );
  return result.rows[0]?.member ?? false;
}

/**
 * The fee row for one person and one Tuesday, created on first ask. Signing up
 * twice keeps the first reference.
 *
 * `holdMinutes` (signup only, and only while card payment is on) gives an
 * unpaid place a deadline. Signing up again restarts a deadline that already
 * exists — that is how someone whose hold lapsed gets a fresh one — but never
 * adds one to a row that had none, so a bank-transfer booking stays safe.
 */
export async function getOrCreateSessionFee(
  session: string,
  signupId: string,
  ref: string,
  holdMinutes: number | null = null,
  /** Sessions to give up once this one is paid (`replaces`); empty leaves what is there. */
  replaces: string[] = [],
): Promise<{ id: string; ref: string; status: "pending" | "paid" | "waived"; claimed: boolean }> {
  await ensureSchema();
  const result = await getPool().query<{ id: string; ref: string; status: "pending" | "paid" | "waived"; claimed: boolean }>(
    `INSERT INTO session_fees (session, signup_id, ref, hold_until, replaces)
     VALUES ($1::date, $2::bigint, $3, CASE WHEN $4::int IS NULL THEN NULL ELSE now() + make_interval(mins => $4::int) END, $5::date[])
     ON CONFLICT (session, signup_id) DO UPDATE SET hold_until = CASE
       WHEN session_fees.status = 'pending' AND session_fees.hold_until IS NOT NULL AND $4::int IS NOT NULL
         THEN now() + make_interval(mins => $4::int)
       ELSE session_fees.hold_until END,
       replaces = CASE WHEN session_fees.status = 'pending' AND cardinality($5::date[]) > 0
         THEN $5::date[] ELSE session_fees.replaces END
     RETURNING id::text AS id, ref, status, claimed_at IS NOT NULL AS claimed`,
    [session, signupId, ref, holdMinutes, replaces],
  );
  return result.rows[0];
}

/**
 * Gives back every unpaid place whose hold has run out: the Tuesday comes off
 * the person's sessions (the fee row stays, so their payment page can say what
 * happened), and the dinner seat is cancelled. Rows with no hold are never
 * touched. Called before anything counts places, so the counts are current
 * without a background job.
 */
export async function releaseExpiredHolds(): Promise<void> {
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    // The same lock markPaidByCard takes, so a payment settling at this very
    // moment cannot be read as still pending and have its place removed.
    await client.query(`SELECT pg_advisory_xact_lock(hashtext('card-holds'))`);
    // Someone who became a member after signing up (the class is paid by
    // transfer and marked by hand, often later) owes nothing: never released.
    await client.query(
      `UPDATE signups g
          SET sessions = array_remove(g.sessions, f.session),
              venue_pledges = g.venue_pledges - (f.session::text),
              updated_at = now()
         FROM session_fees f
        WHERE f.signup_id = g.id AND f.status = 'pending'
          AND f.hold_until IS NOT NULL AND f.hold_until < now()
          AND f.session = ANY(g.sessions)
          -- Nor a 导师团 member or a 志愿者 (2026-11-02): free on Tuesdays like a 共创会员.
          AND NOT EXISTS (SELECT 1 FROM person_roles r WHERE r.signup_id = g.id AND r.role IN ('mentor', 'volunteer'))
          AND NOT EXISTS (
            SELECT 1 FROM course_orders o
             WHERE o.status = 'paid' AND ${memberActiveSql("o")}
               AND (o.signup_id = g.id
                    OR (g.wechat IS NOT NULL AND lower(regexp_replace(o.wechat, '\\s+', '', 'g')) = lower(regexp_replace(g.wechat, '\\s+', '', 'g'))))
          )`,
    );
    await client.query(
      `UPDATE dinner_orders SET status = 'cancelled'
        WHERE status = 'pending' AND hold_until IS NOT NULL AND hold_until < now()`,
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    // Never fatal: every caller is a read or a booking that must still work.
    // The next call releases what this one could not.
    console.error("[holds] could not release lapsed holds", error);
  } finally {
    client.release();
  }
}

/** The Checkout page opened for a payment, and the hold stretched to outlast it. */
export async function attachCheckout(kind: "tuesday" | "dinner" | "member" | "class", ref: string, stripeSession: string, holdMinutes: number): Promise<boolean> {
  await ensureSchema();
  // A refresher's class order (2026-11-25) is held like a membership: no card
  // hold, its place was taken when it signed up.
  if (kind === "member" || kind === "class") {
    // No hold and no cap: the page is simply remembered, so it is reused.
    const result = await getPool().query(
      `UPDATE course_orders SET stripe_session = $2 WHERE ref = $1 AND status = 'pending'`,
      [ref, stripeSession],
    );
    return (result.rowCount ?? 0) > 0;
  }
  const table = kind === "tuesday" ? "session_fees" : "dinner_orders";
  // Only while the place is still theirs: a hold that lapsed while Stripe was
  // being asked for the page has already been given away.
  const result = await getPool().query(
    `UPDATE ${table}
        SET stripe_session = $2,
            hold_until = CASE WHEN hold_until IS NULL THEN NULL
                              ELSE greatest(hold_until, now() + make_interval(mins => $3::int)) END
      WHERE ref = $1 AND status = 'pending' AND (hold_until IS NULL OR hold_until > now())`,
    [ref, stripeSession, holdMinutes],
  );
  return (result.rowCount ?? 0) > 0;
}

/**
 * A membership's yearly renewal was paid (2026-11-02): its year starts again
 * now. Returns the order's reference, or null when the subscription is not a
 * membership — the same Stripe account carries other products' subscriptions.
 */
export async function renewMembership(subscription: string, periodStart: Date): Promise<string | null> {
  await ensureSchema();
  // The year runs from the start of the period paid for, never backwards, so
  // a replayed or late event cannot buy an extra year. Only a paid row: a
  // cancelled or reopened one is not revived by an old subscription.
  const result = await getPool().query<{ ref: string }>(
    `UPDATE course_orders SET paid_at = greatest(paid_at, $3::timestamptz)
      WHERE stripe_subscription = $1 AND course = $2 AND status = 'paid'
      RETURNING ref`,
    // Only the yearly membership ever had a subscription; the 4-week one
    // (2026-11-05) is a one-off payment and never renews.
    [subscription, YEARLY_MEMBERSHIP_ID, periodStart],
  );
  return result.rows[0]?.ref ?? null;
}

/**
 * A lapsed membership bought again (2026-11-02): one row per WeChat ID, so
 * the old row goes back to unpaid with no Checkout page, ready to pay anew.
 */
export async function reopenMembershipOrder(ref: string): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `UPDATE course_orders SET status = 'pending', stripe_session = NULL, stripe_subscription = NULL WHERE ref = $1 AND course = $2`,
    [ref, MEMBERSHIP.id],
  );
}

/**
 * Settles a card payment: the row is paid and its hold cleared. A Tuesday
 * whose hold had already lapsed is put back on the person's sessions — the
 * money arrived, so the place is theirs, even if that makes one over the cap.
 * Returns false when there was nothing to settle (already paid, or no row).
 */
export async function markPaidByCard(kind: "tuesday" | "dinner" | "member" | "class", ref: string, subscription: string | null = null): Promise<boolean> {
  await ensureSchema();
  if (kind === "member" || kind === "class") {
    // The money arrived, so it is paid whatever the row said before. The
    // subscription is kept so renewals can find this order.
    const result = await getPool().query(
      `UPDATE course_orders SET status = 'paid', paid_at = now(), stripe_subscription = coalesce($2, stripe_subscription)
        WHERE ref = $1 AND status <> 'paid'`,
      [ref, subscription],
    );
    return (result.rowCount ?? 0) > 0;
  }
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query(`SELECT pg_advisory_xact_lock(hashtext('card-holds'))`);
    if (kind === "dinner") {
      const result = await client.query(
        `UPDATE dinner_orders SET status = 'paid', paid_at = now(), hold_until = NULL WHERE ref = $1 AND status <> 'paid'`,
        [ref],
      );
      await client.query("COMMIT");
      return (result.rowCount ?? 0) > 0;
    }
    const paid = await client.query<{ signup_id: string; session: string; replaces: string[] }>(
      `UPDATE session_fees SET status = 'paid', paid_at = now(), paid_via = 'card', hold_until = NULL
        WHERE ref = $1 AND status <> 'paid'
        RETURNING signup_id::text AS signup_id, to_char(session, 'YYYY-MM-DD') AS session,
                  ARRAY(SELECT to_char(d, 'YYYY-MM-DD') FROM unnest(replaces) AS d) AS replaces`,
      [ref],
    );
    const row = paid.rows[0];
    if (row) {
      await client.query(
        `UPDATE signups SET sessions = array_append(sessions, $2::date), updated_at = now()
          WHERE id = $1::bigint AND NOT ($2::date = ANY(sessions))`,
        [row.signup_id, row.session],
      );
    }
    await client.query("COMMIT");
    if (row) await giveUpReplaced(row.signup_id, row.session, row.replaces);
    return Boolean(row);
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Once a Tuesday is paid, what it replaces is given up — the session they
 * moved from and that week's Thursday — exactly as cancelling them on /my
 * would. Never the paid Tuesday itself.
 */
async function giveUpReplaced(signupId: string, paidSession: string, replaces: string[]): Promise<void> {
  for (const other of replaces) {
    if (other !== paidSession) await cancelSession(signupId, other);
  }
}

/**
 * A place settled with a 100%-off code (2026-10-19): a Tuesday is waived, a
 * dinner seat marked paid; the hold goes and what the Tuesday replaces is
 * given up, as a payment would. Only a pending row. Returns false otherwise.
 */
export async function compWithCode(kind: "tuesday" | "dinner", ref: string): Promise<boolean> {
  await ensureSchema();
  if (kind === "dinner") {
    const result = await getPool().query(
      `UPDATE dinner_orders SET status = 'paid', paid_at = now(), hold_until = NULL WHERE ref = $1 AND status = 'pending'`,
      [ref],
    );
    return (result.rowCount ?? 0) > 0;
  }
  const result = await getPool().query<{ id: string }>(`SELECT id::text AS id FROM session_fees WHERE ref = $1 AND status = 'pending'`, [ref]);
  const id = result.rows[0]?.id;
  if (!id) return false;
  await setSessionFeeStatus(id, "waived");
  return true;
}

/** A Checkout page Stripe let expire: its place is released now rather than at the hold's end. */
export async function expireCheckout(kind: "tuesday" | "dinner", stripeSession: string): Promise<void> {
  await ensureSchema();
  const table = kind === "tuesday" ? "session_fees" : "dinner_orders";
  await getPool().query(
    `UPDATE ${table} SET hold_until = least(hold_until, now())
      WHERE stripe_session = $1 AND status = 'pending' AND hold_until IS NOT NULL`,
    [stripeSession],
  );
  await releaseExpiredHolds();
}

export type SessionFee = {
  id: string;
  ref: string;
  session: string;
  status: "pending" | "paid" | "waived";
  name: string;
  wechat: string | null;
  claimed_at: string | null;
  paid_at: string | null;
  created_at: string;
  /** Still down for that Tuesday — false once they cancelled, or their hold ran out. */
  booked: boolean;
  /** signup_id, for the card payment's metadata. */
  signup_id: string;
  /** When an unpaid place goes back on offer; null for no deadline. */
  hold_until: Date | null;
  /** The Checkout page last opened for it, if any. */
  stripe_session: string | null;
  /** Sessions given up once it is paid. */
  replaces: string[];
  /** Who settled it, when paid: card, or admin / helper by hand (2026-11-02). */
  paid_via: "card" | "admin" | "helper" | null;
};

/**
 * Who settled a fee, for reading (2026-11-02). Rows paid before `paid_via`
 * existed are NULL: a Checkout session on the row means card, anything else a
 * hand mark. Unpaid rows have none.
 */
const PAID_VIA_SQL = `CASE WHEN f.status <> 'paid' THEN NULL
  ELSE coalesce(f.paid_via, CASE WHEN f.stripe_session IS NOT NULL THEN 'card' ELSE 'admin' END) END`;

const FEE_SELECT = `
  SELECT f.id::text AS id, f.ref, to_char(f.session, 'YYYY-MM-DD') AS session, f.status, g.name, g.wechat,
         f.signup_id::text AS signup_id, f.hold_until, f.stripe_session,
         ${PAID_VIA_SQL} AS paid_via,
         ARRAY(SELECT to_char(d, 'YYYY-MM-DD') FROM unnest(f.replaces) AS d) AS replaces,
         to_char(f.claimed_at AT TIME ZONE 'Australia/Sydney', 'MM-DD HH24:MI') AS claimed_at,
         to_char(f.paid_at AT TIME ZONE 'Australia/Sydney', 'MM-DD HH24:MI') AS paid_at,
         to_char(f.created_at AT TIME ZONE 'Australia/Sydney', 'MM-DD HH24:MI') AS created_at,
         (f.session = ANY(g.sessions)) AS booked
    FROM session_fees f JOIN signups g ON g.id = f.signup_id`;

/** One fee by its payment reference, for the payment page. */
export async function getSessionFeeByRef(ref: string): Promise<SessionFee | null> {
  await ensureSchema();
  await releaseExpiredHolds();
  const result = await getPool().query<SessionFee>(`${FEE_SELECT} WHERE f.ref = $1`, [ref]);
  return result.rows[0] ?? null;
}

/** "I've transferred": records when, for a pending fee only. Never marks anything paid. */
export async function claimSessionFee(ref: string): Promise<boolean> {
  await ensureSchema();
  const result = await getPool().query(
    `UPDATE session_fees SET claimed_at = coalesce(claimed_at, now()) WHERE ref = $1 AND status = 'pending'`,
    [ref],
  );
  return (result.rowCount ?? 0) > 0;
}

/** Every fee for the given Tuesdays, for /admin. */
export async function listSessionFees(sessions: string[]): Promise<SessionFee[]> {
  await ensureSchema();
  if (sessions.length === 0) return [];
  const result = await getPool().query<SessionFee>(
    `${FEE_SELECT} WHERE f.session = ANY($1::date[]) ORDER BY f.session, f.created_at`,
    [sessions],
  );
  return result.rows;
}

/** Marks a fee paid, waived, or back to pending. */
export async function setSessionFeeStatus(
  id: string,
  status: "pending" | "paid" | "waived",
  /** Who marked it paid by hand; recorded as `paid_via` (a card payment never comes through here). */
  by: "admin" | "helper" = "admin",
): Promise<void> {
  await ensureSchema();
  // Settled by hand (a transfer, or waived): the place is theirs, so the hold
  // goes, and what it replaces is given up as a card payment would.
  const result = await getPool().query<{ signup_id: string; session: string; replaces: string[] }>(
    `UPDATE session_fees SET status = $2, paid_at = CASE WHEN $2 = 'paid' THEN now() ELSE NULL END,
            -- An already-paid row keeps who paid it: marking a card payment
            -- paid again must not turn it into a hand mark.
            paid_via = CASE WHEN $2 <> 'paid' THEN NULL WHEN status = 'paid' THEN paid_via ELSE $3 END,
            hold_until = CASE WHEN $2 = 'pending' THEN hold_until ELSE NULL END
      WHERE id = $1::bigint
      RETURNING signup_id::text AS signup_id, to_char(session, 'YYYY-MM-DD') AS session,
                ARRAY(SELECT to_char(d, 'YYYY-MM-DD') FROM unnest(replaces) AS d) AS replaces`,
    [id, status, by],
  );
  const row = result.rows[0];
  if (row && status !== "pending") {
    // Money arrived for a place whose hold had lapsed: it is theirs again.
    // Waiving does not put back a Tuesday somebody had already left.
    if (status === "paid") await getPool().query(
      `UPDATE signups SET sessions = array_append(sessions, $2::date), updated_at = now()
        WHERE id = $1::bigint AND NOT ($2::date = ANY(sessions))`,
      [row.signup_id, row.session],
    );
    await giveUpReplaced(row.signup_id, row.session, row.replaces);
  }
}

/** One person booked on a paid Tuesday, with where their fee stands — the organiser's door list. */
export type TuesdayFeeRow = {
  signup_id: string;
  name: string;
  wechat: string | null;
  member: boolean;
  fee_id: string | null;
  ref: string | null;
  status: "pending" | "paid" | "waived" | null;
  claimed_at: string | null;
  paid_at: string | null;
  /** Who settled it, when paid: card, or admin / helper by hand (2026-11-02). */
  paid_via: "card" | "admin" | "helper" | null;
  /** need / project / help for this Tuesday (2026-11-01), and their one sentence. */
  bring: string | null;
  topic: string | null;
};

/**
 * Everyone booked on a Tuesday, whether or not a fee row exists yet: someone
 * who moved a Thursday onto it, or came off its waitlist, has none until they
 * open /my. Members first flagged, so the list reads "who still owes".
 */
export async function listTuesdayFeeDesk(session: string): Promise<TuesdayFeeRow[]> {
  await ensureSchema();
  await releaseExpiredHolds();
  const result = await getPool().query<TuesdayFeeRow>(
    `SELECT g.id::text AS signup_id, g.name, g.wechat,
            EXISTS (
              SELECT 1 FROM course_orders o
               WHERE o.status = 'paid' AND ${memberActiveSql("o")}
                 AND (o.signup_id = g.id
                      OR (g.wechat IS NOT NULL AND lower(regexp_replace(o.wechat, '\\s+', '', 'g')) = lower(regexp_replace(g.wechat, '\\s+', '', 'g'))))
            ) OR EXISTS (SELECT 1 FROM person_roles r WHERE r.signup_id = g.id AND r.role IN ('mentor', 'volunteer')) AS member,
            f.id::text AS fee_id, f.ref, f.status, ${PAID_VIA_SQL} AS paid_via,
            to_char(f.claimed_at AT TIME ZONE 'Australia/Sydney', 'MM-DD HH24:MI') AS claimed_at,
            to_char(f.paid_at AT TIME ZONE 'Australia/Sydney', 'MM-DD HH24:MI') AS paid_at,
            g.tuesday_bring ->> ($1::date)::text AS bring,
            nullif(g.topic, '') AS topic
       FROM signups g
       LEFT JOIN session_fees f ON f.signup_id = g.id AND f.session = $1::date
      WHERE $1::date = ANY(g.sessions)
      ORDER BY g.created_at`,
    [session],
  );
  return result.rows;
}

/* =============================================================================
   Thursday's opening shares (2026-10-15)
============================================================================= */

/** What someone offered to share; blank leaves an earlier answer in place. Only on their own row. */
export async function setShareTopic(signupId: string, topic: string): Promise<void> {
  await ensureSchema();
  await getPool().query(`UPDATE signups SET share_topic = $2 WHERE id = $1::bigint`, [signupId, topic]);
}

export type ShareCandidate = {
  signup_id: string;
  name: string;
  wechat: string | null;
  demo_intent: string | null;
  share_topic: string | null;
  building: string | null;
  picked: boolean;
  /** What a picked speaker handed in on /speak (2026-11-19); null until then. */
  brief: Brief | null;
  brief_at: Date | null;
  review: Review | null;
  reviewed_at: Date | null;
  deck_code: string | null;
  deck_key: string | null;
};

/** Everyone booked for a morning who offered to share (yes first, then maybe), with whether they are picked. */
export async function listShareCandidates(session: string): Promise<ShareCandidate[]> {
  await ensureSchema();
  const result = await getPool().query<Omit<ShareCandidate, "brief" | "review"> & { brief: unknown; review: unknown }>(
    `SELECT g.id::text AS signup_id, g.name, g.wechat, g.demo_intent, g.share_topic, g.building,
            x.signup_id IS NOT NULL AS picked,
            x.brief, x.brief_at, x.review, x.reviewed_at, x.deck_code, x.deck_key
       FROM signups g
       LEFT JOIN session_shares x ON x.session = $1::date AND x.signup_id = g.id
      WHERE $1::date = ANY(g.sessions)
        AND (g.demo_intent IN ('yes', 'maybe') OR x.signup_id IS NOT NULL)
      ORDER BY (g.demo_intent = 'yes') DESC, g.updated_at`,
    [session],
  );
  return result.rows.map((row) => ({ ...row, brief: readBrief(row.brief), review: storedReview(row.review) }));
}

/** Picks or unpicks someone to share at the start of a morning; picks keep their order. */
export async function setSessionShare(session: string, signupId: string, picked: boolean): Promise<void> {
  await ensureSchema();
  if (picked) {
    await getPool().query(
      `INSERT INTO session_shares (session, signup_id, position)
       VALUES ($1::date, $2::bigint, (SELECT coalesce(max(position), 0) + 1 FROM session_shares WHERE session = $1::date))
       ON CONFLICT (session, signup_id) DO NOTHING`,
      [session, signupId],
    );
  } else {
    await getPool().query(`DELETE FROM session_shares WHERE session = $1::date AND signup_id = $2::bigint`, [session, signupId]);
  }
}

/** Who opens a morning, in order: name and what they will share. Public on the day page — no contact details. */
export async function listSessionShares(session: string): Promise<{ name: string; topic: string | null }[]> {
  await ensureSchema();
  const result = await getPool().query<{ name: string; topic: string | null }>(
    `SELECT g.name, nullif(g.share_topic, '') AS topic
       FROM session_shares x JOIN signups g ON g.id = x.signup_id
      WHERE x.session = $1::date
      ORDER BY x.position`,
    [session],
  );
  return result.rows;
}

/* =============================================================================
   A picked speaker hands in their talk (2026-11-19, speak.ts)
============================================================================= */

/** The week's theme for a Thursday, or null if none has been set. */
export async function getSessionTheme(session: string): Promise<string | null> {
  await ensureSchema();
  const result = await getPool().query<{ theme: string }>(`SELECT theme FROM session_themes WHERE session = $1::date`, [session]);
  return result.rows[0]?.theme ?? null;
}

/** Sets a Thursday's theme; blank clears it. */
export async function setSessionTheme(session: string, theme: string): Promise<void> {
  await ensureSchema();
  if (!theme) {
    await getPool().query(`DELETE FROM session_themes WHERE session = $1::date`, [session]);
    return;
  }
  await getPool().query(
    `INSERT INTO session_themes (session, theme) VALUES ($1::date, $2)
     ON CONFLICT (session) DO UPDATE SET theme = EXCLUDED.theme, updated_at = now()`,
    [session, theme],
  );
}

export type SpeakerShare = {
  name: string;
  theme: string | null;
  brief: Brief | null;
  briefAt: Date | null;
  review: Review | null;
  reviewedAt: Date | null;
  reviewCount: number;
  deckCode: string | null;
  deckKey: string | null;
};

/** One speaker's pick for a morning, or null if they are not (or no longer) picked. */
export async function getSpeakerShare(session: string, signupId: string): Promise<SpeakerShare | null> {
  await ensureSchema();
  const result = await getPool().query<{
    name: string; theme: string | null; brief: unknown; brief_at: Date | null; review: unknown;
    reviewed_at: Date | null; review_count: number; deck_code: string | null; deck_key: string | null;
  }>(
    `SELECT g.name, t.theme, x.brief, x.brief_at, x.review, x.reviewed_at, x.review_count, x.deck_code, x.deck_key
       FROM session_shares x
       JOIN signups g ON g.id = x.signup_id
       LEFT JOIN session_themes t ON t.session = x.session
      WHERE x.session = $1::date AND x.signup_id = $2::bigint`,
    [session, signupId],
  );
  const row = result.rows[0];
  if (!row) return null;
  return {
    name: row.name,
    theme: row.theme,
    brief: readBrief(row.brief),
    briefAt: row.brief_at,
    review: storedReview(row.review),
    reviewedAt: row.reviewed_at,
    reviewCount: row.review_count,
    deckCode: row.deck_code,
    deckKey: row.deck_key,
  };
}

/**
 * The speaker's room, opened on their first visit and reused after that.
 *
 * A stored code is only trusted while its key still matches: a room closed
 * from /admin frees its four digits for somebody else's room, and the
 * speaker must then get a fresh one, never that one. Two first visits at once
 * both open a room; the conditional update keeps one and the other is closed.
 */
export async function ensureSpeakerDeck(session: string, signupId: string, title: string): Promise<{ code: string; key: string } | null> {
  const share = await getSpeakerShare(session, signupId);
  if (!share) return null;

  if (share.deckCode && share.deckKey) {
    const existing = await getDeck(share.deckCode);
    if (existing && existing.presenterKey === share.deckKey) return { code: share.deckCode, key: share.deckKey };
  }

  const deck = await createDeck(title);
  const claimed = await getPool().query(
    `UPDATE session_shares SET deck_code = $3, deck_key = $4
      WHERE session = $1::date AND signup_id = $2::bigint AND deck_code IS NOT DISTINCT FROM $5`,
    [session, signupId, deck.code, deck.presenterKey, share.deckCode],
  );
  if (claimed.rowCount === 1) return { code: deck.code, key: deck.presenterKey };

  await deleteDeck(deck.code);
  const again = await getSpeakerShare(session, signupId);
  return again?.deckCode && again.deckKey ? { code: again.deckCode, key: again.deckKey } : null;
}

/** Saves the four answers. False if the person is no longer picked for that morning. */
export async function saveSpeakerBrief(session: string, signupId: string, brief: Brief): Promise<boolean> {
  await ensureSchema();
  const result = await getPool().query(
    `UPDATE session_shares SET brief = $3::jsonb, brief_at = now() WHERE session = $1::date AND signup_id = $2::bigint`,
    [session, signupId, JSON.stringify(brief)],
  );
  return result.rowCount === 1;
}

export async function saveSpeakerReview(session: string, signupId: string, review: Review): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `UPDATE session_shares SET review = $3::jsonb, reviewed_at = now() WHERE session = $1::date AND signup_id = $2::bigint`,
    [session, signupId, JSON.stringify(review)],
  );
}

/** One read out of this speaker's allowance for the morning (SPEAKER_REVIEW_LIMIT). */
export async function spendSpeakerReviewCall(session: string, signupId: string): Promise<boolean> {
  await ensureSchema();
  const pool = getPool();
  return spendSpeakerReview((sql, params) => pool.query(sql, params), session, signupId);
}

/** Gives one read back to this speaker (day's cap refused, or the model failed). */
export async function refundSpeakerReviewCall(session: string, signupId: string): Promise<void> {
  await ensureSchema();
  const pool = getPool();
  await refundSpeakerReview((sql, params) => pool.query(sql, params), session, signupId);
}

/** One read out of the whole site's day (review_budget). See coach-budget.ts. */
export async function spendReviewCall(limit: number): Promise<boolean> {
  await ensureSchema();
  const pool = getPool();
  return spendFrom((sql, params) => pool.query(sql, params), limit, REVIEW_BUDGET_SQL);
}

/** The words on each page of a room, in page order ("" for a picture). */
export async function listDeckSlideText(code: string): Promise<string[]> {
  await ensureSchema();
  const result = await getPool().query<{ text: string | null }>(
    `SELECT text FROM deck_slides WHERE code = $1 ORDER BY idx`,
    [code],
  );
  return result.rows.map((row) => row.text ?? "");
}

/* =============================================================================
   Everyone orders one thing at the venue (2026-10-15)
============================================================================= */

/** Records what someone will order at a morning. Only on their own row. */
/** What someone brings to one Build Tuesday: need / project / help (2026-11-01). Only on their own row. */
export async function setTuesdayBring(signupId: string, session: string, bring: string): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `UPDATE signups SET tuesday_bring = tuesday_bring || jsonb_build_object($2::text, $3::text) WHERE id = $1::bigint`,
    [signupId, session, bring],
  );
}

export async function setVenuePledge(signupId: string, session: string, pledge: string): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `UPDATE signups SET venue_pledges = venue_pledges || jsonb_build_object($2::text, $3::text) WHERE id = $1::bigint`,
    [signupId, session, pledge],
  );
}

/** The drink order this WeChat ID already has for a morning, so a second signup updates it instead of adding one. */
export async function findOrderFor(session: string, wechat: string): Promise<string | null> {
  await ensureSchema();
  const result = await getPool().query<{ id: string }>(
    `SELECT id::text AS id FROM drink_orders WHERE session = $1::date AND lower(wechat) = lower($2) ORDER BY id LIMIT 1`,
    [session, wechat],
  );
  return result.rows[0]?.id ?? null;
}

/** For a morning: how many booked people said drink, food, or nothing yet. */
export async function countVenuePledges(session: string): Promise<{ drink: number; food: number; none: number }> {
  await ensureSchema();
  const result = await getPool().query<{ drink: number; food: number; none: number }>(
    `SELECT count(*) FILTER (WHERE venue_pledges ->> ($1::date::text) IS NOT NULL AND venue_pledges ->> ($1::date::text) <> 'food')::int AS drink,
            count(*) FILTER (WHERE venue_pledges ->> ($1::date::text) = 'food')::int AS food,
            count(*) FILTER (WHERE venue_pledges ->> ($1::date::text) IS NULL)::int AS none
       FROM signups WHERE $1::date = ANY(sessions)`,
    [session],
  );
  return result.rows[0] ?? { drink: 0, food: 0, none: 0 };
}

/* =============================================================================
   The dinner after a Thursday (2026-10-15, dinner.ts)
============================================================================= */

export type DinnerStatus = "pending" | "paid" | "cancelled" | "waitlist";

/**
 * Books (or re-books) a dinner seat. Signing up twice keeps the reference and
 * updates the dish; a cancelled seat is reopened. Seats are counted under a
 * transaction-scoped lock, so two people cannot both take the last one.
 */
export async function bookDinner(input: { session: string; signupId: string; dish: string; ref: string; cap: number; holdMinutes?: number | null }): Promise<{ ref: string; status: DinnerStatus }> {
  await ensureSchema();
  await releaseExpiredHolds();
  const hold = input.holdMinutes ?? null;
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [`dinner:${input.session}`]);
    const existing = await client.query<{ id: string; ref: string; status: DinnerStatus }>(
      `SELECT id::text AS id, ref, status FROM dinner_orders WHERE session = $1::date AND signup_id = $2::bigint`,
      [input.session, input.signupId],
    );
    const row = existing.rows[0];
    if (row && row.status !== "cancelled") {
      await client.query(`UPDATE dinner_orders SET dish = $2 WHERE id = $1::bigint`, [row.id, input.dish]);
      await client.query("COMMIT");
      return { ref: row.ref, status: row.status };
    }
    const taken = await client.query<{ n: number }>(
      `SELECT count(*)::int AS n FROM dinner_orders WHERE session = $1::date AND status IN ('pending', 'paid')`,
      [input.session],
    );
    const status: DinnerStatus = (taken.rows[0]?.n ?? 0) < input.cap ? "pending" : "waitlist";
    // A seat (not a waitlist place) gets a deadline to pay while card payment
    // is on; a reopened seat gets a fresh one and a fresh Checkout page.
    const saved = await client.query<{ ref: string; status: DinnerStatus }>(
      `INSERT INTO dinner_orders (session, signup_id, dish, ref, status, hold_until)
       VALUES ($1::date, $2::bigint, $3, $4, $5,
               CASE WHEN $6::int IS NULL OR $5 <> 'pending' THEN NULL ELSE now() + make_interval(mins => $6::int) END)
       ON CONFLICT (session, signup_id) DO UPDATE SET dish = EXCLUDED.dish, status = EXCLUDED.status,
         created_at = now(), claimed_at = NULL, paid_at = NULL,
         hold_until = EXCLUDED.hold_until
       RETURNING ref, status`,
      [input.session, input.signupId, input.dish, input.ref, status, hold],
    );
    await client.query("COMMIT");
    return saved.rows[0];
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export type DinnerOrder = {
  id: string;
  ref: string;
  session: string;
  name: string;
  wechat: string | null;
  dish: string;
  status: DinnerStatus;
  claimed_at: string | null;
  paid_at: string | null;
  created_at: string;
  signup_id: string;
  /** When an unpaid seat goes back on offer; null for no deadline. */
  hold_until: Date | null;
  stripe_session: string | null;
};

const DINNER_SELECT = `
  SELECT d.id::text AS id, d.ref, to_char(d.session, 'YYYY-MM-DD') AS session, g.name, g.wechat, d.dish, d.status,
         d.signup_id::text AS signup_id, d.hold_until, d.stripe_session,
         to_char(d.claimed_at AT TIME ZONE 'Australia/Sydney', 'MM-DD HH24:MI') AS claimed_at,
         to_char(d.paid_at AT TIME ZONE 'Australia/Sydney', 'MM-DD HH24:MI') AS paid_at,
         to_char(d.created_at AT TIME ZONE 'Australia/Sydney', 'MM-DD HH24:MI') AS created_at
    FROM dinner_orders d JOIN signups g ON g.id = d.signup_id`;

export async function getDinnerByRef(ref: string): Promise<DinnerOrder | null> {
  await ensureSchema();
  await releaseExpiredHolds();
  const result = await getPool().query<DinnerOrder>(`${DINNER_SELECT} WHERE d.ref = $1`, [ref]);
  return result.rows[0] ?? null;
}

/** "I've transferred": records when, for a pending seat only. Never marks anything paid. */
export async function claimDinner(ref: string): Promise<boolean> {
  await ensureSchema();
  const result = await getPool().query(
    `UPDATE dinner_orders SET claimed_at = coalesce(claimed_at, now()) WHERE ref = $1 AND status = 'pending'`,
    [ref],
  );
  return (result.rowCount ?? 0) > 0;
}

/** Someone's dinner seat for one Thursday, for /my. Null when they have none. */
export async function getDinnerFor(session: string, signupId: string): Promise<DinnerOrder | null> {
  await ensureSchema();
  await releaseExpiredHolds();
  const result = await getPool().query<DinnerOrder>(`${DINNER_SELECT} WHERE d.session = $1::date AND d.signup_id = $2::bigint`, [session, signupId]);
  return result.rows[0] ?? null;
}

export async function listDinner(session: string): Promise<DinnerOrder[]> {
  await ensureSchema();
  await releaseExpiredHolds();
  const result = await getPool().query<DinnerOrder>(`${DINNER_SELECT} WHERE d.session = $1::date ORDER BY d.created_at`, [session]);
  return result.rows;
}

export async function setDinnerStatus(id: string, status: DinnerStatus): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `UPDATE dinner_orders SET status = $2, paid_at = CASE WHEN $2 = 'paid' THEN now() ELSE NULL END WHERE id = $1::bigint`,
    [id, status],
  );
}

export type CourseKitInput = {
  course: string;
  kind: "card" | "spec";
  payload: Record<string, string>;
  name: string | null;
  wechat: string | null;
};

/** One handed-in card or spec from the class workbook (`/api/class-kit`). */
export async function saveCourseKit(input: CourseKitInput): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `INSERT INTO course_kit (course, kind, payload, name, wechat) VALUES ($1, $2, $3::jsonb, $4, $5)`,
    [input.course, input.kind, JSON.stringify(input.payload), input.name, input.wechat],
  );
}

export type CourseKitRecord = {
  id: string;
  kind: string;
  payload: Record<string, string>;
  name: string | null;
  wechat: string | null;
  created_at: string;
};

/** Everything handed in for one class, newest first, for the organiser's export. */
export async function listCourseKit(course: string): Promise<CourseKitRecord[]> {
  await ensureSchema();
  const result = await getPool().query<CourseKitRecord>(
    `SELECT id::text AS id, kind, payload, name, wechat,
            to_char(created_at AT TIME ZONE 'Australia/Sydney', 'YYYY-MM-DD HH24:MI') AS created_at
       FROM course_kit
      WHERE course = $1
      ORDER BY created_at DESC, id DESC`,
    [course],
  );
  return result.rows;
}


/* ── A work's progress (2026-11-02, progress.ts) ─────────────────────── */

/** Columns read back for every record; the date as text so no time zone can move it. */
const PROGRESS_COLUMNS = `
  id::text AS id,
  member_id::text AS member_id,
  work_hash,
  to_char(happened_on, 'YYYY-MM-DD') AS happened_on,
  kind,
  title,
  detail,
  proof_url,
  (confirmed_at IS NOT NULL) AS confirmed
`;

/** Records a new entry as a draft. Returns its id. */
export async function addProgress(input: ProgressInput): Promise<string> {
  await ensureSchema();
  const result = await getPool().query<{ id: string }>(
    `INSERT INTO work_progress (member_id, work_hash, happened_on, kind, title, detail, proof_url)
     VALUES ($1::bigint, $2, $3::date, $4, $5, $6, $7)
     RETURNING id::text AS id`,
    [input.memberId, input.workHash, input.happenedOn, input.kind, input.title, input.detail, input.proofUrl],
  );
  return result.rows[0].id;
}

/** Confirms (the maker agreed to show it) or takes an entry back to draft. */
export async function setProgressConfirmed(id: string, confirmed: boolean): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `UPDATE work_progress SET confirmed_at = CASE WHEN $2::boolean THEN COALESCE(confirmed_at, now()) ELSE NULL END
      WHERE id = $1::bigint`,
    [id, confirmed],
  );
}

export async function deleteProgress(id: string): Promise<void> {
  await ensureSchema();
  await getPool().query(`DELETE FROM work_progress WHERE id = $1::bigint`, [id]);
}

/**
 * Records, optionally only confirmed ones and only for some members. Public
 * pages always pass `confirmedOnly`; the filter is also applied again by
 * `publicTimeline`, so a draft needs two mistakes to leak.
 */
export async function listProgress(options: { confirmedOnly?: boolean; memberIds?: readonly string[] } = {}): Promise<ProgressEntry[]> {
  await ensureSchema();
  const where: string[] = [];
  const params: unknown[] = [];
  if (options.confirmedOnly) where.push("confirmed_at IS NOT NULL");
  if (options.memberIds) {
    params.push(options.memberIds);
    where.push(`member_id = ANY($${params.length}::bigint[])`);
  }
  const result = await getPool().query<ProgressEntry>(
    `SELECT ${PROGRESS_COLUMNS} FROM work_progress
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY happened_on DESC, id DESC`,
    params,
  );
  return result.rows;
}


/* ── The check-in desk (2026-11-02, desk.ts) ─────────────────────────── */

/**
 * Everyone one session's desk needs: booked, waitlisted, or checked in
 * without either (a walk-in), with their check-in, 共创会员 status and — on a
 * paid Tuesday — their fee. Organiser-only: it carries WeChat IDs.
 */
export async function listDeskRows(session: string): Promise<DeskRow[]> {
  await ensureSchema();
  // Lapsed card holds first, as the fee desk does: otherwise someone whose
  // hold ran out still shows as booked and owing until another page runs it.
  await releaseExpiredHolds();
  const result = await getPool().query<DeskRow>(
    `SELECT g.id::text AS id, g.name, g.wechat, nullif(g.wechat_name, '') AS wechat_name,
            ($1::date = ANY(g.sessions)) AS booked,
            ($1::date = ANY(g.waitlist)) AS waitlisted,
            to_char(c.created_at AT TIME ZONE 'Australia/Sydney', 'HH24:MI') AS checked_in_at,
            c.source,
            EXISTS (
              SELECT 1 FROM course_orders o
               WHERE o.status = 'paid' AND ${memberActiveSql("o")}
                 AND (o.signup_id = g.id
                      OR (g.wechat IS NOT NULL AND lower(regexp_replace(o.wechat, '\\s+', '', 'g')) = lower(regexp_replace(g.wechat, '\\s+', '', 'g'))))
            ) AS member,
            EXISTS (SELECT 1 FROM person_roles r WHERE r.signup_id = g.id AND r.role = 'mentor') AS mentor,
            EXISTS (SELECT 1 FROM person_roles r WHERE r.signup_id = g.id AND r.role = 'volunteer') AS volunteer,
            EXISTS (SELECT 1 FROM person_roles r WHERE r.signup_id = g.id AND r.role = 'builder') AS builder,
            f.status AS fee_status,
            ${PAID_VIA_SQL} AS paid_via,
            to_char(f.claimed_at AT TIME ZONE 'Australia/Sydney', 'MM-DD HH24:MI') AS claimed_at,
            g.tuesday_bring ->> ($1::date)::text AS bring,
            nullif(g.topic, '') AS topic,
            nullif(g.building, '') AS building,
            COALESCE((SELECT array_agg(to_char(x, 'YYYY-MM-DD') ORDER BY x) FROM unnest(g.sessions) AS x), '{}') AS sessions
       FROM signups g
       LEFT JOIN checkins c ON c.signup_id = g.id AND c.session = $1::date
       LEFT JOIN session_fees f ON f.signup_id = g.id AND f.session = $1::date
      WHERE $1::date = ANY(g.sessions) OR $1::date = ANY(g.waitlist) OR c.id IS NOT NULL
      ORDER BY g.created_at`,
    [session],
  );
  return result.rows;
}


/* ── The 共创会员 register (2026-11-02, membership-admin.ts) ────────────── */

export type MembershipRow = {
  id: string;
  course: string;
  name: string;
  wechat: string;
  ref: string;
  stripe_session: string | null;
  note: string | null;
  /** YYYY-MM-DD, Sydney. */
  paid_on: string;
  /**
   * The last day it counts, Sydney. Yearly orders: the day the year (plus the
   * grace week isMember allows) is counted to, without the grace. 4-week
   * orders: their cohort's last Tuesday; empty when paid after every cohort.
   */
  expires_on: string;
  active: boolean;
};

/** Every paid membership order (yearly and 4-week), newest first, with whether it still counts. */
export async function listMemberships(): Promise<MembershipRow[]> {
  await ensureSchema();
  const result = await getPool().query<MembershipRow>(
    `SELECT id::text AS id, course, name, wechat, ref, stripe_session, note,
            to_char(paid_at AT TIME ZONE 'Australia/Sydney', 'YYYY-MM-DD') AS paid_on,
            CASE WHEN course = '${MEMBERSHIP.id}'
                 THEN coalesce(to_char((${cohortValidUntilSql("paid_at")}) AT TIME ZONE 'Australia/Sydney' - interval '1 day', 'YYYY-MM-DD'), '')
                 ELSE to_char((paid_at AT TIME ZONE 'Australia/Sydney') + interval '1 year', 'YYYY-MM-DD') END AS expires_on,
            coalesce(${memberActiveSql("")}, false) AS active
       FROM course_orders
      WHERE status = 'paid' AND (course IN (${MEMBER_COURSES_SQL}) OR course = '${MEMBERSHIP.id}') AND paid_at IS NOT NULL
      ORDER BY paid_at DESC`,
  );
  return result.rows;
}

/**
 * Records a membership paid outside the site. "already" when this WeChat ID
 * is already a current member; an unpaid /join order for them is completed
 * rather than duplicated. The paid date is the day they paid (Sydney): before
 * 2026-11-05 it is a yearly membership and the year runs from then; from
 * then on a 4-week one, in the cohort that date falls in.
 */
export async function addManualMembership(input: { name: string; wechat: string; paidOn: string; note: string }): Promise<"added" | "already" | "checkout_open"> {
  await ensureSchema();
  const wechat = input.wechat.trim();
  const note = `手动登记：${input.note}`;
  // Which deal the payment was under (2026-11-05): paid before the 4-week
  // membership went on sale, it is the yearly one and keeps a year; from
  // then on it is a 4-week order, counted to the end of its cohort.
  const course = input.paidOn < MEMBERSHIP_4W_FROM ? YEARLY_MEMBERSHIP_ID : MEMBERSHIP.id;
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    // The same lock createCourseOrder takes, so a /join checkout and this
    // cannot both make an order for one person at once.
    await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [`course:${course}`]);
    const current = await client.query(
      `SELECT 1 FROM course_orders
        WHERE status = 'paid' AND ${memberActiveSql("")}
          AND lower(regexp_replace(wechat, '\\s+', '', 'g')) = lower(regexp_replace($1, '\\s+', '', 'g'))`,
      [wechat],
    );
    if (current.rowCount) {
      await client.query("ROLLBACK");
      return "already";
    }
    const paidAt = `${input.paidOn} 12:00 Australia/Sydney`;
    // One row per person per course (course_orders_person_idx), cancelled
    // ones included: an earlier order of theirs is reused, never duplicated.
    const open = await client.query<{ id: string; status: string; stripe_session: string | null }>(
      `SELECT id::text AS id, status, stripe_session FROM course_orders
        WHERE course = $1
          AND lower(regexp_replace(wechat, '\\s+', '', 'g')) = lower(regexp_replace($2, '\\s+', '', 'g'))`,
      [course, wechat],
    );
    const existing = open.rows[0];
    // An unfinished /join whose card page may still be open: that page could
    // still take the money, and the payment would then land on an order
    // already marked paid. Refused; the organiser waits for it to lapse.
    if (existing && existing.status === "pending" && existing.stripe_session) {
      await client.query("ROLLBACK");
      return "checkout_open";
    }
    if (existing) {
      await client.query(
        `UPDATE course_orders SET status = 'paid', paid_at = $2::timestamptz, note = $3, name = $4,
                stripe_session = NULL, stripe_subscription = NULL
          WHERE id = $1::bigint`,
        [existing.id, paidAt, note, input.name],
      );
    } else {
      await client.query(
        `INSERT INTO course_orders (course, name, wechat, ref, status, paid_at, note)
         VALUES ($1, $2, $3, $4, 'paid', $5::timestamptz, $6)`,
        [course, input.name, wechat, newMemberRef(), paidAt, note],
      );
    }
    await client.query("COMMIT");
    return "added";
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}


/* ── Roles: 共建者 and 导师团 (2026-11-02, person-roles.ts) ────────────── */

export type PersonRoleRow = {
  signup_id: string;
  role: PersonRoleKind;
  note: string | null;
  name: string;
  wechat: string | null;
  added_on: string;
  /** Exact grant time; signs an assistant's personal link (assistantStamp). */
  stamp: string;
};

export async function listPersonRoles(): Promise<PersonRoleRow[]> {
  await ensureSchema();
  const result = await getPool().query<PersonRoleRow>(
    `SELECT r.signup_id::text AS signup_id, r.role, r.note, g.name, g.wechat,
            to_char(r.created_at AT TIME ZONE 'Australia/Sydney', 'YYYY-MM-DD') AS added_on,
            (extract(epoch FROM r.created_at) * 1000000)::bigint::text AS stamp
       FROM person_roles r JOIN signups g ON g.id = r.signup_id
      ORDER BY r.role, r.created_at`,
  );
  return result.rows;
}

/** Gives someone a role, or updates its note if they already have it. */
export async function setPersonRole(signupId: string, role: PersonRoleKind, note: string | null): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `INSERT INTO person_roles (signup_id, role, note) VALUES ($1::bigint, $2, $3)
     ON CONFLICT (signup_id, role) DO UPDATE SET note = EXCLUDED.note`,
    [signupId, role, note],
  );
}

export async function removePersonRole(signupId: string, role: PersonRoleKind): Promise<void> {
  await ensureSchema();
  await getPool().query(`DELETE FROM person_roles WHERE signup_id = $1::bigint AND role = $2`, [signupId, role]);
}

/**
 * Whether Build Tuesday is free for this person: a 共创会员, on the 导师团, or a
 * 志愿者 (2026-11-02). Every place that waives the fee asks this, not isMember.
 */
/**
 * When this person was given the 助理 role, as an exact stamp (microseconds
 * since the epoch), or null if they do not hold it. The assistant's link and
 * cookie are signed over it (admin-auth.ts), so re-adding the role changes it.
 */
export async function assistantStamp(signupId: string): Promise<string | null> {
  await ensureSchema();
  const result = await getPool().query<{ stamp: string }>(
    `SELECT (extract(epoch FROM created_at) * 1000000)::bigint::text AS stamp
       FROM person_roles WHERE signup_id = $1::bigint AND role = 'assistant'`,
    [signupId],
  );
  return result.rows[0]?.stamp ?? null;
}

export async function isTuesdayFree(signupId: string): Promise<boolean> {
  await ensureSchema();
  const mentor = await getPool().query(`SELECT 1 FROM person_roles WHERE signup_id = $1::bigint AND role IN ('mentor', 'volunteer')`, [signupId]);
  return Boolean(mentor.rowCount) || (await isMember(signupId));
}

/**
 * What /my shows besides the sessions (2026-11-02): the person's card, if
 * any, and their roles. One page answers "what did I sign up for, where is my
 * card, what am I here" — before, those were three pages to find.
 */
export async function getMyExtras(signupId: string): Promise<{
  card: { slug: string; published: boolean } | null;
  mentor: boolean;
  volunteer: boolean;
  builder: boolean;
}> {
  await ensureSchema();
  const card = await getPool().query<{ slug: string; published: boolean }>(
    `SELECT slug, published_at IS NOT NULL AS published FROM members WHERE signup_id = $1::bigint`,
    [signupId],
  );
  const roles = await getPool().query<{ role: string }>(`SELECT role FROM person_roles WHERE signup_id = $1::bigint`, [signupId]);
  const has = (role: string) => roles.rows.some((row) => row.role === role);
  return { card: card.rows[0] ?? null, mentor: has("mentor"), volunteer: has("volunteer"), builder: has("builder") };
}

/** Signups matching a name or WeChat ID, for adding someone to a role. */
export async function searchSignups(query: string): Promise<{ id: string; name: string; wechat: string | null; building: string | null }[]> {
  await ensureSchema();
  const needle = query.toLowerCase().replace(/\s+/g, "");
  if (!needle) return [];
  const result = await getPool().query<{ id: string; name: string; wechat: string | null; building: string | null }>(
    `SELECT id::text AS id, name, wechat, building FROM signups
      WHERE position($1 in lower(regexp_replace(name, '\\s+', '', 'g'))) > 0
         OR position($1 in lower(regexp_replace(coalesce(wechat, ''), '\\s+', '', 'g'))) > 0
      ORDER BY updated_at DESC NULLS LAST, id DESC
      LIMIT 20`,
    [needle],
  );
  return result.rows;
}


/** Takes the payment hold off someone's Tuesday place: they are in the room (2026-11-02). */
export async function clearFeeHold(session: string, signupId: string): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `UPDATE session_fees SET hold_until = NULL WHERE session = $1::date AND signup_id = $2::bigint AND status = 'pending'`,
    [session, signupId],
  );
}


/* ── The ticketed trial Thursdays (2026-12-04, trial.ts) ────────────────── */

type TrialRow = {
  session: string;
  tickets_humanitix: number | null;
  tickets_luma: number | null;
  tickets_eventbrite: number | null;
  tickets_other: number | null;
  refunds: number | null;
  headcount: number | null;
  needs_logged: number | null;
  review_note: string | null;
  volunteer_ids: string[];
};

/** What has been typed in for each trial Thursday; an empty record for any not yet saved. */
export async function getTrialRecords(sessions: readonly string[] = TRIAL_THURSDAYS): Promise<TrialRecord[]> {
  await ensureSchema();
  const result = await getPool().query<TrialRow>(
    `SELECT to_char(session, 'YYYY-MM-DD') AS session, tickets_humanitix, tickets_luma, tickets_eventbrite, tickets_other,
            refunds, headcount, needs_logged, review_note,
            COALESCE((SELECT array_agg(x::text) FROM unnest(volunteer_ids) AS x), '{}') AS volunteer_ids
       FROM trial_sessions
      WHERE session = ANY($1::date[])`,
    [sessions],
  );
  const saved = new Map(result.rows.map((row) => [row.session, row]));
  return sessions.map((session) => {
    const row = saved.get(session);
    if (!row) return emptyTrialRecord(session);
    return {
      session,
      tickets: { humanitix: row.tickets_humanitix, luma: row.tickets_luma, eventbrite: row.tickets_eventbrite, other: row.tickets_other },
      refunds: row.refunds,
      headcount: row.headcount,
      needsLogged: row.needs_logged,
      reviewNote: row.review_note,
      volunteerIds: row.volunteer_ids,
    };
  });
}

/** Saves the whole form for one trial Thursday: last save wins, as with every admin form. */
export async function saveTrialRecord(record: TrialRecord): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `INSERT INTO trial_sessions (session, tickets_humanitix, tickets_luma, tickets_eventbrite, tickets_other,
                                 refunds, headcount, needs_logged, review_note, volunteer_ids)
     VALUES ($1::date, $2, $3, $4, $5, $6, $7, $8, $9, $10::bigint[])
     ON CONFLICT (session) DO UPDATE SET
       tickets_humanitix = EXCLUDED.tickets_humanitix, tickets_luma = EXCLUDED.tickets_luma,
       tickets_eventbrite = EXCLUDED.tickets_eventbrite, tickets_other = EXCLUDED.tickets_other,
       refunds = EXCLUDED.refunds, headcount = EXCLUDED.headcount, needs_logged = EXCLUDED.needs_logged,
       review_note = EXCLUDED.review_note, volunteer_ids = EXCLUDED.volunteer_ids, updated_at = now()`,
    [
      record.session,
      record.tickets.humanitix,
      record.tickets.luma,
      record.tickets.eventbrite,
      record.tickets.other,
      record.refunds,
      record.headcount,
      record.needsLogged,
      record.reviewNote,
      record.volunteerIds,
    ],
  );
}

/**
 * What the site itself recorded on each of `sessions`, in one query. See
 * `TrialCounts` for what each number counts. "Returning" asks for an earlier
 * check-in or an earlier booked session, because the first sessions predate
 * check-ins and a booking was all that was kept.
 */
export async function getTrialCounts(sessions: readonly string[] = TRIAL_THURSDAYS): Promise<Map<string, TrialCounts>> {
  await ensureSchema();
  const result = await getPool().query<{ session: string } & Record<keyof TrialCounts, number>>(
    `SELECT to_char(s.session, 'YYYY-MM-DD') AS session,
            (SELECT count(*) FROM checkins c WHERE c.session = s.session)::int AS "checkedIn",
            (SELECT count(*) FROM checkins c
               JOIN signups g ON g.id = c.signup_id
               LEFT JOIN person_profiles p ON p.signup_id = g.id
              WHERE c.session = s.session
                AND COALESCE(nullif(btrim(p.industry), ''), nullif(btrim(g.industry), '')) IS NOT NULL)::int AS "saidIndustry",
            (SELECT count(*) FROM person_session_notes n WHERE n.session = s.session AND btrim(n.note) <> '')::int AS "sessionNotes",
            (SELECT count(*) FROM feedback f WHERE f.session = s.session)::int AS feedback,
            (SELECT count(*) FROM feedback f WHERE f.session = s.session AND f.wants_call)::int AS "wantsCall",
            (SELECT count(*) FROM checkins c
               JOIN signups g ON g.id = c.signup_id
              WHERE c.session = s.session
                AND (EXISTS (SELECT 1 FROM checkins e WHERE e.signup_id = c.signup_id AND e.session < s.session)
                     OR EXISTS (SELECT 1 FROM unnest(g.sessions) AS x WHERE x < s.session)))::int AS returning,
            (SELECT count(*) FROM checkins c
               JOIN signups g ON g.id = c.signup_id
              WHERE c.session = s.session AND g.lang = 'en')::int AS english
       FROM unnest($1::date[]) AS s(session)`,
    [sessions],
  );
  return new Map(result.rows.map(({ session, ...counts }) => [session, counts]));
}
