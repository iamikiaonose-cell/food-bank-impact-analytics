const assert = require("node:assert/strict");
const {allocate} = require("./app.js");

for (let packs = 0; packs <= 300; packs++) {
  for (let volunteers = 0; volunteers <= 15; volunteers++) {
    const rows = allocate(packs, volunteers);
    assert.equal(rows.reduce((sum, row) => sum + row.served, 0),
      Math.min(packs, volunteers * 20, 260));
    assert.ok(rows.every(row => row.served >= 0 && row.shortfall >= 0));
    assert.ok(rows.every(row => row.served + row.shortfall === row.demand));
  }
}
assert.deepEqual(allocate(180, 8).map(row => row.served), [74,49,37]);
assert.throws(() => allocate(-1, 3), RangeError);
assert.throws(() => allocate(2.5, 3), RangeError);
console.log("4,816 capacity scenarios and boundary checks passed.");
