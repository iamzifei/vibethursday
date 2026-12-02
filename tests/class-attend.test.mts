/**
 * In the room or online, as stored on a class order (James 2026-12-02). Its own
 * file because the database tests in course.test.mts close the shared pool.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { newCourseRef } from "../src/lib/course.ts";

test(
  "★ online or in the room is saved, can be changed, and is never wiped by a blank",
  { skip: process.env.COURSE_TEST_DATABASE_URL ? false : "set COURSE_TEST_DATABASE_URL to a throwaway local Postgres to run this" },
  async () => {
    const url = process.env.COURSE_TEST_DATABASE_URL!;
    assert.ok(["localhost", "127.0.0.1", "::1", "[::1]"].includes(new URL(url).hostname), "only a database on this machine");
    process.env.DATABASE_URL = url;
    const { createCourseOrder, ensureSchema, getCourseOrderByRef, getPool, listCourseOrders } = await import("../src/lib/db.ts");
    await ensureSchema();
    const course = `attend-${Date.now()}`;
    const signUp = (attend: "venue" | "online" | null) =>
      createCourseOrder({ course, cap: 5, signupId: null, name: "Ann", wechat: "ann", industry: null, bizFocus: [], note: null, ref: newCourseRef(), attend });
    try {
      const { ref } = await signUp("online");
      assert.equal((await getCourseOrderByRef(ref))?.attend, "online");
      await signUp(null);
      assert.equal((await getCourseOrderByRef(ref))?.attend, "online");
      await signUp("venue");
      assert.equal((await listCourseOrders(course))[0].attend, "venue");
    } finally {
      await getPool().query(`DELETE FROM course_orders WHERE course = $1`, [course]);
      await getPool().end();
    }
  },
);
