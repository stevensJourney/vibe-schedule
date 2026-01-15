#!/usr/bin/env node

// Support rotation scheduler with alternating off Fridays.
// Inputs: --start YYYY-MM-DD (Monday), --startEngineer <name>, --offFriday true|false, --weeks N

const TEAM = ["Steven", "Simon", "Christiaan", "Manrich"];

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const key = argv[i];
    if (!key.startsWith("--")) continue;
    const k = key.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      args[k] = true; // flags if ever needed
    } else {
      args[k] = next;
      i++;
    }
  }
  return args;
}

function isValidEngineer(name) {
  return TEAM.includes(name);
}

function parseDate(str) {
  const d = new Date(str);
  return isNaN(d.getTime()) ? null : d;
}

function isMonday(date) {
  return date.getDay() === 1; // Monday = 1
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function fmtDate(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function rotateToHead(order, name) {
  const idx = order.indexOf(name);
  if (idx <= 0) return order;
  return order.slice(idx).concat(order.slice(0, idx));
}

function main() {
  const args = parseArgs(process.argv);
  const startStr = args.start;
  const startEngineer = args.startEngineer;
  const offFridayStr = args.offFriday;
  const weeks = args.weeks ? parseInt(args.weeks, 10) : 26;

  if (!startStr) {
    console.error("Error: --start YYYY-MM-DD is required (must be a Monday).");
    process.exit(1);
  }
  const startDate = parseDate(startStr);
  if (!startDate) {
    console.error("Error: --start must be a valid date (YYYY-MM-DD).");
    process.exit(1);
  }
  if (!isMonday(startDate)) {
    console.error("Error: --start date must be a Monday.");
    process.exit(1);
  }
  if (!startEngineer || !isValidEngineer(startEngineer)) {
    console.error(`Error: --startEngineer must be one of: ${TEAM.join(", ")}`);
    process.exit(1);
  }
  if (offFridayStr !== "true" && offFridayStr !== "false") {
    console.error("Error: --offFriday must be 'true' or 'false'.");
    process.exit(1);
  }
  if (!Number.isInteger(weeks) || weeks <= 0) {
    console.error("Error: --weeks must be a positive integer.");
    process.exit(1);
  }

  let offFriday = offFridayStr === "true";
  let order = rotateToHead([...TEAM], startEngineer);
  let index = 0;

  let currentMonday = new Date(startDate);
  let lastAssigned = null;
  const counts = Object.fromEntries(TEAM.map((n) => [n, 0]));
  const offCounts = Object.fromEntries(TEAM.map((n) => [n, 0]));
  const history = Object.fromEntries(TEAM.map((n) => [n, []])); // week indices per engineer

  for (let i = 0; i < weeks; i++) {
    const weekFriday = addDays(currentMonday, 4);
    // Pick next from single rotating order; avoid consecutive weeks for same person.
    let assigned = order[index];
    if (assigned === lastAssigned) {
      index = (index + 1) % order.length;
      assigned = order[index];
    }
    const offLabel = offFriday ? "yes" : "no ";

    console.log(`Week of ${fmtDate(currentMonday)} → ${fmtDate(weekFriday)} | Off Friday: ${offLabel} | ${assigned}`);

    lastAssigned = assigned;
    counts[assigned]++;
    if (offFriday) offCounts[assigned]++;
    history[assigned].push(i); // record this week index for rotation-gap stats
    // Advance index: always move by one; on off-Friday weeks add an extra step
    index = (index + 1) % order.length;
    if (offFriday) index = (index + 1) % order.length;

    currentMonday = addDays(currentMonday, 7);
    offFriday = !offFriday; // alternate each week
  }

  // Fairness summary
  console.log("\nFairness (total weeks this interval):");
  for (const name of TEAM) {
    console.log(`- ${name}: ${counts[name]}`);
  }

  // Off-Friday coverage counts
  console.log("\nOff-Friday coverage (weeks this interval):");
  for (const name of TEAM) {
    console.log(`- ${name}: ${offCounts[name]}`);
  }

  // Rotation gap stats (in weeks) per engineer
  function average(nums) {
    if (!nums.length) return null;
    return nums.reduce((a, b) => a + b, 0) / nums.length;
  }
  console.log("\nRotation gap stats (weeks):");
  for (const name of TEAM) {
    const weeks = history[name];
    if (weeks.length < 2) {
      console.log(`- ${name}: n/a`);
      continue;
    }
    const gaps = [];
    for (let j = 1; j < weeks.length; j++) {
      gaps.push(weeks[j] - weeks[j - 1]);
    }
    const avgGap = average(gaps);
    const minGap = Math.min(...gaps);
    console.log(`- ${name}: avg ${avgGap.toFixed(2)}, min ${minGap}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
