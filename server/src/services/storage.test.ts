import assert from "node:assert/strict";
import test from "node:test";
import { persistDataUrl } from "./storage.js";

test("persistDataUrl leaves normal urls alone", async () => {
  assert.equal(await persistDataUrl("https://cdn.example/logo.png"), "https://cdn.example/logo.png");
  assert.equal(await persistDataUrl("/uploads/logo.png"), "/uploads/logo.png");
});
