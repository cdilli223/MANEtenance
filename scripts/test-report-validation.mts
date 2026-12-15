import assert from "node:assert/strict";
import test from "node:test";
import { createReport, ReportValidationError } from "../lib/reports/report.ts";

const reporter = { name: "Test User", uni: "tu123" };

test("Lerner map resources retain their issue types and mapped areas", () => {
  const report = createReport({
    ...reporter,
    locationId: "lerner-hall",
    appliance: "Lerner 5 printer",
    area: "5th floor · PawPrint",
    issueType: "Paper jam",
  });
  assert.equal(report.area, "5th floor · PawPrint");
  assert.equal(report.issueType, "Paper jam");
});

test("other buildings accept general facility issues", () => {
  const report = createReport({
    ...reporter,
    locationId: "mudd",
    appliance: "Elevator",
    issueType: "Maintenance issue",
  });
  assert.equal(report.locationId, "mudd");
});

test("general facilities reject invalid issue types", () => {
  assert.throws(() => createReport({
    ...reporter,
    locationId: "mudd",
    appliance: "Elevator",
    issueType: "Paper jam",
  }), ReportValidationError);
});
