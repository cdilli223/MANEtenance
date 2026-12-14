import assert from "node:assert/strict";
import { test } from "node:test";
import { FLOOR_PLANS, type PlanPoint } from "../lib/floorPlans.ts";

function containsPoint(polygon: readonly PlanPoint[], point: PlanPoint) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    if ((a.y > point.y) !== (b.y > point.y) &&
      point.x < (b.x - a.x) * (point.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

test("Lerner resource regions are unique, appropriate, and contain their pins", () => {
  for (const plan of Object.values(FLOOR_PLANS["lerner-hall"])) {
    assert.ok(plan.nativeMap);
    const regions = [...plan.nativeMap.rooms, ...plan.nativeMap.features];
    const assigned = new Set<string>();

    for (const pin of plan.pins) {
      const matches = regions.filter((region) => region.id === pin.regionId);
      assert.equal(matches.length, 1, `${pin.id}: expected exactly one matching region`);
      assert.ok(!assigned.has(pin.regionId), `${pin.id}: region already assigned`);
      assigned.add(pin.regionId);

      const region = matches[0];
      if ("polygon" in region) {
        assert.equal(pin.resourceKind, "Printer", pin.id);
        assert.ok(containsPoint(region.polygon, pin.point), `${pin.id}: pin outside room`);
      } else {
        assert.equal(region.kind, pin.resourceKind === "Bathroom" ? "restrooms" : "computer-station", pin.id);
        assert.ok(pin.point.x >= region.x && pin.point.x <= region.x + region.width &&
          pin.point.y >= region.y && pin.point.y <= region.y + region.height, `${pin.id}: pin outside feature`);
      }
    }
  }
});
