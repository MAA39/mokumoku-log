const assert = require("assert");
const {
  calculateMinutes,
  formatMinutes,
  getMonthlyCount,
  sortLogs
} = require("../mokumoku-log-extension/popup-utils");

function test(name, fn) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    console.error(`not ok - ${name}`);
    throw error;
  }
}

test("calculateMinutes returns elapsed minutes between start and end time", () => {
  assert.strictEqual(calculateMinutes("19:00", "21:30"), 150);
});

test("calculateMinutes returns a negative value when end time is earlier", () => {
  assert.strictEqual(calculateMinutes("21:00", "19:30"), -90);
});

test("formatMinutes renders hours and zero-padded minutes", () => {
  assert.strictEqual(formatMinutes(125), "2時間05分");
});

test("getMonthlyCount counts logs in the given year-month", () => {
  const logs = [
    { date: "2026-05-01" },
    { date: "2026-05-25" },
    { date: "2026-04-30" }
  ];

  assert.strictEqual(getMonthlyCount(logs, "2026-05"), 2);
});

test("sortLogs sorts by date and start time descending", () => {
  const logs = [
    { id: "a", date: "2026-05-24", startTime: "20:00" },
    { id: "b", date: "2026-05-25", startTime: "19:00" },
    { id: "c", date: "2026-05-25", startTime: "21:00" }
  ];

  assert.deepStrictEqual(sortLogs(logs).map((log) => log.id), ["c", "b", "a"]);
});
