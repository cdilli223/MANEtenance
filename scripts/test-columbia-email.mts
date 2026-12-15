import assert from "node:assert/strict";
import test from "node:test";
import { isColumbiaEmail, isEligibleColumbiaUser } from "../lib/supabase/columbiaEmail.ts";

test("accepts only the exact Columbia email domain", () => {
  for (const email of ["student@columbia.edu", " Student@COLUMBIA.EDU "]) assert.equal(isColumbiaEmail(email), true);
  for (const email of ["student@gmail.com", "student@dept.columbia.edu", "student@columbia.edu.example.com", "@columbia.edu", "student@@columbia.edu", "student @columbia.edu", null, undefined]) {
    assert.equal(isColumbiaEmail(email), false);
  }
});

test("requires a confirmed Columbia email for protected access", () => {
  assert.equal(isEligibleColumbiaUser({ email: "student@columbia.edu", email_confirmed_at: "2026-01-01T00:00:00Z" }), true);
  assert.equal(isEligibleColumbiaUser({ email: "student@columbia.edu" }), false);
  assert.equal(isEligibleColumbiaUser({ email: "student@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" }), false);
  assert.equal(isEligibleColumbiaUser(null), false);
});
