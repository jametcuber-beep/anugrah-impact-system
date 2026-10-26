import { test } from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword, signUserToken, readUserToken, isAccountActive, hashToken, onboardingRequirement } from "./auth.js";

test("password hash verifies", async () => {
  const hash = await hashPassword("Anugrah2026!");
  assert.equal(await verifyPassword("Anugrah2026!", hash), true);
  assert.equal(await verifyPassword("wrong", hash), false);
});

test("jwt round trip", () => {
  const token = signUserToken({
    id: "1",
    email: "admin@anugrah.org",
    name: "Admin",
    role: "Super Admin",
    initials: "AU",
  });
  const user = readUserToken(token);
  assert.equal(user?.email, "admin@anugrah.org");
  assert.equal(user?.role, "Super Admin");
});

test("invite tokens are stored as a hash", () => {
  const hash = hashToken("abc");
  assert.equal(hash, hashToken("abc"));
  assert.notEqual(hash, "abc");
});

test("staff and partner onboarding asks for a document", () => {
  assert.equal(onboardingRequirement("Finance Staff").required, true);
  assert.equal(onboardingRequirement("Partner").label, "Partnership agreement");
  assert.equal(onboardingRequirement("Super Admin").required, false);
});

test("only Active accounts may sign in", () => {
  assert.equal(isAccountActive("Active"), true);
  assert.equal(isAccountActive(undefined), true);
  assert.equal(isAccountActive("Inactive"), false);
  assert.equal(isAccountActive("suspended"), false);
});

test("password hash verifies", async () => {
  const hash = await hashPassword("Anugrah2026!");
  assert.equal(await verifyPassword("Anugrah2026!", hash), true);
  assert.equal(await verifyPassword("wrong", hash), false);
});

test("jwt round trip", () => {
  const token = signUserToken({
    id: "1",
    email: "admin@anugrah.org",
    name: "Admin",
    role: "Super Admin",
    initials: "AU",
  });
  const user = readUserToken(token);
  assert.equal(user?.email, "admin@anugrah.org");
  assert.equal(user?.role, "Super Admin");
});
