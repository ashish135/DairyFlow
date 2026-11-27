const test = require("node:test");
const assert = require("node:assert/strict");
test("arithmetic for processing loss stays non-negative", () => {
  const input = 25,
    output = 24.5;
  assert.equal(Number((input - output).toFixed(2)), 0.5);
  assert.ok(output <= input);
});
