import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isAdminSession } from "@/lib/admin-auth";
import { getSessionTheme, getTrialCounts, getTrialRecords, listPersonRoles } from "@/lib/db";
import { formatSession } from "@/lib/sessions";
import {
  MAX_REVIEW_NOTE,
  percent,
  PLATFORM_LABEL,
  TARGETS,
  TICKET_PLATFORMS,
  TRIAL_THURSDAYS,
  trialMetrics,
  type Check,
  type TrialCounts,
  type TrialMetrics,
  type TrialRecord,
} from "@/lib/trial";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "收费试点 · 后台", robots: { index: false, follow: false } };

type PageProps = { searchParams: Promise<{ saved?: string }> };

const NO_COUNTS: TrialCounts = { checkedIn: 0, saidIndustry: 0, sessionNotes: 0, feedback: 0, wantsCall: 0, returning: 0, english: 0 };

const ATTENDANCE_FROM: Record<NonNullable<TrialMetrics["attendanceFrom"]>, string> = {
  headcount: "手数",
  estimate: "按票估算",
  checkins: "只有签到数",
};

/**
 * The two ticketed trial Thursdays (2026-12-04, trial.ts; two since 2026-12-07), side by side:
 * what was typed in from the ticketing sites, and what the site itself
 * recorded on the day. One form per Thursday for the hand-typed part.
 * Organiser-only, like /admin/roles.
 */
export default async function TrialPage({ searchParams }: PageProps) {
  if (!isAdminSession((await cookies()).get(ADMIN_COOKIE)?.value)) {
    return (
      <main className="shell section">
        <p className="body">没有权限。先打开一次后台链接。</p>
      </main>
    );
  }

  const { saved } = await searchParams;
  const [records, counts, themes, roles] = await Promise.all([
    getTrialRecords(),
    getTrialCounts(),
    Promise.all(TRIAL_THURSDAYS.map((session) => getSessionTheme(session))),
    listPersonRoles(),
  ]);
  const volunteers = roles.filter((row) => row.role === "volunteer");
  const nameOf = new Map(volunteers.map((row) => [row.signup_id, row.name]));
  const rows = records.map((record, index) => {
    const count = counts.get(record.session) ?? NO_COUNTS;
    return { record, counts: count, theme: themes[index], metrics: trialMetrics(record, count) };
  });

  return (
    <main className="shell section stack-6 trial">
      <div className="stack-2">
        <h1 className="h2" style={{ margin: 0 }}>收费试点 · 2 场周四</h1>
        <p className="body-sm" style={{ margin: 0, color: "var(--fg3)" }}>
          票数、退款从售票网站后台抄过来，手填；签到、行业、反馈、想一对一、回头客、英文报名者由网站自己数。没填的显示「—」，不当 0 算。
        </p>
      </div>
      {saved && <p className="alert alert--success" role="status">已保存 {saved}。</p>}

      <section className="stack-3" aria-label="两场对比">
        <h2 className="h3" style={{ margin: 0 }}>两场对比</h2>
        <div className="trial-table-wrap">
          <table className="trial-table">
            <thead>
              <tr>
                <th scope="col">指标</th>
                {rows.map(({ record }) => (
                  <th scope="col" key={record.session}>
                    <a href={`#s-${record.session}`}>{record.session.slice(5)}</a>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <CompareRow label="主题" cells={rows.map((row) => row.theme ?? "—")} />
              <CompareRow label="卖出票" cells={rows.map((row) => show(row.metrics.sold))} />
              <CompareRow label="退款" cells={rows.map((row) => show(row.metrics.refunds))} />
              <CompareRow label="留下的票" cells={rows.map((row) => show(row.metrics.kept))} />
              <CompareRow label="到场" cells={rows.map((row) => attendanceText(row.metrics))} />
              <CompareRow label="签到" cells={rows.map((row) => checkText(row.metrics.checkinRate))} />
              <CompareRow label="说了行业" cells={rows.map((row) => checkText(row.metrics.industryRate))} />
              <CompareRow label="需求记录" cells={rows.map((row) => (row.record.needsLogged === null ? "—" : checkText(row.metrics.needsRate)))} />
              <CompareRow label="反馈" cells={rows.map((row) => `${row.counts.feedback}${row.metrics.feedbackMet ? " ✓" : ""}`)} />
              <CompareRow label="想一对一" cells={rows.map((row) => String(row.counts.wantsCall))} />
              <CompareRow label="回头客" cells={rows.map((row) => String(row.counts.returning))} />
              <CompareRow label="英文报名者" cells={rows.map((row) => String(row.counts.english))} />
            </tbody>
          </table>
        </div>
        <p className="body-sm" style={{ margin: 0, color: "var(--fg3)" }}>
          目标：签到 ÷ 到场 ≥ {percent(TARGETS.checkin)} · 说了行业 ÷ 到场 ≥ {percent(TARGETS.industry)} · 需求记录 ≥ 到场的一半 · 反馈 ≥ {TARGETS.feedback} 份。达标打 ✓。
        </p>
      </section>

      {rows.map((row) => (
        <TrialSession key={row.record.session} {...row} volunteers={volunteers} nameOf={nameOf} />
      ))}

      <section className="card stack-3" id="volunteers">
        <h2 className="h3" style={{ margin: 0 }}>志愿者 · {volunteers.length} 人</h2>
        <p className="body-sm" style={{ margin: 0 }}>
          在 <a href="/admin/roles#volunteer">身份与助理</a> 里加。每场勾谁在门口 / 签到，在上面那一场的「编辑」里勾。
          要让志愿者用手机操作签到台，还要同时加为「助理」，把专属登录链接发给 TA。
        </p>
        {volunteers.length > 0 && <p className="body-sm" style={{ margin: 0 }}>{volunteers.map((row) => row.name).join("、")}</p>}
      </section>
    </main>
  );
}

function show(value: number | null): string {
  return value === null ? "—" : String(value);
}

function checkText(check: Check): string {
  if (check.rate === null) return String(check.value);
  return `${check.value}（${percent(check.rate)}${check.met ? " ✓" : ""}）`;
}

function attendanceText(metrics: TrialMetrics): string {
  if (metrics.attendance === null || metrics.attendanceFrom === null) return "—";
  return `${metrics.attendanceFrom === "estimate" ? "约 " : ""}${metrics.attendance}（${ATTENDANCE_FROM[metrics.attendanceFrom]}）`;
}

function CompareRow({ label, cells }: { label: string; cells: string[] }) {
  return (
    <tr>
      <th scope="row">{label}</th>
      {cells.map((cell, index) => (
        <td key={index}>{cell}</td>
      ))}
    </tr>
  );
}

function TrialSession({
  record,
  counts,
  theme,
  metrics,
  volunteers,
  nameOf,
}: {
  record: TrialRecord;
  counts: TrialCounts;
  theme: string | null;
  metrics: TrialMetrics;
  volunteers: { signup_id: string; name: string }[];
  nameOf: Map<string, string>;
}) {
  const onDuty = record.volunteerIds.map((id) => nameOf.get(id)).filter(Boolean);
  const sold = TICKET_PLATFORMS.filter((platform) => record.tickets[platform] !== null)
    .map((platform) => `${PLATFORM_LABEL[platform]} ${record.tickets[platform]}`)
    .join(" · ");

  return (
    <section className="card stack-3 trial-session" id={`s-${record.session}`}>
      <div className="stack-1">
        <h2 className="h3" style={{ margin: 0 }}>{formatSession(record.session, "zh")}</h2>
        <p className="body-sm" style={{ margin: 0 }}>主题：{theme ?? <span style={{ color: "var(--fg3)" }}>还没定</span>}</p>
      </div>

      <dl className="trial-stats">
        <Stat label="卖出票" value={show(metrics.sold)} note={sold || undefined} />
        <Stat label="退款" value={show(metrics.refunds)} />
        <Stat label="到场" value={attendanceText(metrics)} />
        <Stat label="签到" value={checkText(metrics.checkinRate)} />
        <Stat label="说了行业" value={checkText(metrics.industryRate)} note="后台标注或报名表里有行业" />
        <Stat
          label="需求记录"
          value={record.needsLogged === null ? "—" : checkText(metrics.needsRate)}
          note={`需求记录条数（手填）；/admin/tag 当场备注 ${counts.sessionNotes} 条`}
        />
        <Stat label="反馈" value={`${counts.feedback}${metrics.feedbackMet ? " ✓" : ""}`} />
        <Stat label="想一对一" value={String(counts.wantsCall)} note="反馈表里勾的" />
        <Stat label="回头客" value={String(counts.returning)} note="签到的人里以前来过的" />
        <Stat label="英文报名者" value={String(counts.english)} note="签到的人里用英文表报名的" />
        <Stat label="志愿者" value={onDuty.length ? onDuty.join("、") : "—"} />
      </dl>

      {record.reviewNote && <p className="body-sm trial-note">{record.reviewNote}</p>}

      <p className="body-sm" style={{ margin: 0 }}>
        <a href={`/admin/desk?s=${record.session}`}>签到台</a> · <a href={`/admin/door?s=${record.session}`}>门口签到码</a> ·{" "}
        <a href={`/admin/tag`}>标注来的人</a>
      </p>

      <details className="trial-edit">
        <summary className="btn btn--secondary">编辑这一场</summary>
        <form method="post" action="/api/admin/trial" className="stack-3 trial-form">
          <input type="hidden" name="session" value={record.session} />
          <label className="stack-1">
            <span className="body-sm">主题（开场分享的题目，留空 = 清掉）</span>
            <input className="field" name="theme" defaultValue={theme ?? ""} maxLength={120} />
          </label>
          <fieldset className="trial-fieldset">
            <legend className="body-sm">卖出票（从各平台后台抄，没有就留空）</legend>
            <div className="trial-grid">
              {TICKET_PLATFORMS.map((platform) => (
                <label className="stack-1" key={platform}>
                  <span className="body-sm">{PLATFORM_LABEL[platform]}</span>
                  <CountInput name={`tickets_${platform}`} value={record.tickets[platform]} />
                </label>
              ))}
            </div>
          </fieldset>
          <div className="trial-grid">
            <label className="stack-1">
              <span className="body-sm">退款张数</span>
              <CountInput name="refunds" value={record.refunds} />
            </label>
            <label className="stack-1">
              <span className="body-sm">现场手数人数</span>
              <CountInput name="headcount" value={record.headcount} />
            </label>
            <label className="stack-1">
              <span className="body-sm">需求记录条数</span>
              <CountInput name="needs_logged" value={record.needsLogged} />
            </label>
          </div>
          <label className="stack-1">
            <span className="body-sm">复盘（一句话，或一页复盘的链接）</span>
            <textarea className="field" name="review_note" rows={3} maxLength={MAX_REVIEW_NOTE} defaultValue={record.reviewNote ?? ""} />
          </label>
          <fieldset className="trial-fieldset">
            <legend className="body-sm">门口 / 签到的志愿者</legend>
            {volunteers.length === 0 ? (
              <p className="body-sm" style={{ margin: 0, color: "var(--fg3)" }}>
                还没有志愿者，先到 <a href="/admin/roles#volunteer">身份与助理</a> 加。
              </p>
            ) : (
              <div className="trial-checks">
                {volunteers.map((person) => (
                  <label className="trial-check" key={person.signup_id}>
                    <input type="checkbox" name="volunteers" value={person.signup_id} defaultChecked={record.volunteerIds.includes(person.signup_id)} />
                    <span>{person.name}</span>
                  </label>
                ))}
              </div>
            )}
          </fieldset>
          <button className="btn btn--primary btn--block" type="submit">保存 {record.session.slice(5)}</button>
        </form>
      </details>
    </section>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="trial-stat">
      <dt className="trial-stat__label">{label}</dt>
      <dd className="trial-stat__value">{value}</dd>
      {note && <dd className="trial-stat__note">{note}</dd>}
    </div>
  );
}

function CountInput({ name, value }: { name: string; value: number | null }) {
  return <input className="field" name={name} type="text" inputMode="numeric" pattern="\d{0,4}" defaultValue={value ?? ""} placeholder="—" />;
}
