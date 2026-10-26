import { test } from "node:test";
import assert from "node:assert/strict";
import { canReadList, paginate, scopedList } from "./access.js";
import { isPartner, isSuperAdmin, isStaff, canWritePrograms, canWriteFinance, publicRecord } from "../types.js";

test("paginate slices a list", () => {
  const rows = Array.from({ length: 12 }, (_, i) => i + 1);
  const page1 = paginate(rows, 1, 5);
  assert.deepEqual(page1.items, [1, 2, 3, 4, 5]);
  assert.equal(page1.total, 12);
  assert.equal(page1.pages, 3);
  const page3 = paginate(rows, 3, 5);
  assert.deepEqual(page3.items, [11, 12]);
});

test("role helpers", () => {
  assert.equal(isPartner({ id: "1", email: "a", name: "A", role: "Partner", initials: "A" }), true);
  assert.equal(isSuperAdmin({ id: "1", email: "a", name: "A", role: "Super Admin", initials: "AU" }), true);
  assert.equal(isStaff({ id: "1", email: "a", name: "A", role: "Programs Staff", initials: "PS" }), true);
  assert.equal(isStaff({ id: "1", email: "a", name: "A", role: "Finance Staff", initials: "FS" }), true);
  assert.equal(isStaff({ id: "1", email: "a", name: "A", role: "Partner", initials: "PA" }), false);
  assert.equal(canWritePrograms({ id: "1", email: "a", name: "A", role: "Programs Staff", initials: "PS" }), true);
  assert.equal(canWritePrograms({ id: "1", email: "a", name: "A", role: "Finance Staff", initials: "FS" }), false);
  assert.equal(canWriteFinance({ id: "1", email: "a", name: "A", role: "Finance Staff", initials: "FS" }), true);
  assert.equal(canWriteFinance({ id: "1", email: "a", name: "A", role: "Programs Staff", initials: "PS" }), false);
});

test("a partner only sees projects funded by their organization", async () => {
  const partner = {
    id: "p",
    email: "contact@abcfoundation.org",
    name: "ABC",
    role: "Partner" as const,
    initials: "AB",
    partnerName: "ABC Foundation",
  };
  const projects = await scopedList("projects", partner);
  assert.deepEqual(projects.map((row) => row.title).sort(), ["Church MakeOver 90"]);
  const programs = await scopedList("programs", partner);
  assert.ok(programs.some((row) => row.name === "Church MakeOver"));
  assert.equal(programs.some((row) => row.name === "GoodNews"), false);
  const expenses = await scopedList("expenses", partner);
  assert.equal(expenses.length, 0);
});

test("staff search lists stay inside the pages that role can open", async () => {
  const programs = {
    id: "ps",
    email: "programs@anugrah.org",
    name: "Programs",
    role: "Programs Staff" as const,
    initials: "PS",
  };
  const finance = {
    id: "fs",
    email: "finance@anugrah.org",
    name: "Finance",
    role: "Finance Staff" as const,
    initials: "FS",
  };
  assert.equal(canReadList(programs, "donations"), false);
  assert.equal(canReadList(finance, "programs"), false);
  assert.equal((await scopedList("donations", programs)).length, 0);
  assert.equal((await scopedList("programs", finance)).length, 0);
  assert.ok((await scopedList("programs", programs)).length > 0);
});

test("publicRecord strips password fields", () => {
  const row = publicRecord({ id: "1", email: "a@b.c", passwordHash: "secret", password: "x", inviteTokenHash: "h" });
  assert.equal("passwordHash" in row, false);
  assert.equal("inviteTokenHash" in row, false);
  assert.equal("password" in row, false);
  assert.equal(row.email, "a@b.c");
});
