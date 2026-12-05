import assert from "node:assert/strict";
import test from "node:test";
import { demoSizeMeasurements, measurementFields, parseMeasurements } from "../lib/size-measurements.mjs";

function formWith(fields) {
  const form = new FormData();
  for (const field of Object.keys(measurementFields)) form.set(field, fields[field] ?? "");
  return form;
}

test("measurements accept local decimal notation and omit blank fields", () => {
  assert.deepEqual(parseMeasurements(formWith({ chest: "59,5", sleeve: "64" })), { chest: 59.5, sleeve: 64 });
});

test("measurements reject missing inputs, empty rows and impossible values", () => {
  assert.equal(parseMeasurements(new FormData()), null);
  for (const input of ["", "0", "301", "-5", "20cm", "1e2"]) {
    assert.equal(parseMeasurements(formWith({ length: input })), null);
  }
});

test("demonstration measurements keep size labels and use the relevant dimensions", () => {
  const [small, medium] = demoSizeMeasurements("bomber", ["S", "M"]);
  assert.equal(small.size, "S");
  assert.equal(medium.isDemo, true);
  assert.ok(small.values.chest < medium.values.chest);
  assert.deepEqual(demoSizeMeasurements("caps", ["ONE"])[0].values, { circumference: 57 });
  assert.deepEqual(Object.keys(demoSizeMeasurements("jeans", ["28"])[0].values), ["waist", "inseam"]);
});
